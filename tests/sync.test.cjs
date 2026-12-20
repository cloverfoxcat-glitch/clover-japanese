// node --test tests/sync.test.cjs — no npm dependencies.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {LearningRepository, LocalStorageAdapter, RealtimeAdapter, STORE_KEY, compare, reviewId, validateSettings} = require('../js/sync.js');
const copy = value => JSON.parse(JSON.stringify(value));
const settings = {enabled: true, url: 'https://demo.supabase.co', anon_key: 'sb_publishable_local_test_key', sync_key: '11111111-1111-4111-8111-111111111111'};
class MemoryStorage {
  constructor() { this.map = new Map(); this.fail = false; }
  getItem(key) { return this.map.get(key) ?? null; }
  setItem(key, value) { if (this.fail) throw new Error('quota'); this.map.set(key, value); }
}
const validators = {
  pack: p => { assert.equal(typeof p.pack_id, 'string'); return copy(p); },
  review: r => { assert(r.pack.pack_id && r.segment.id); return copy(r); },
  position: p => { assert(p.pack_id && p.segment_id); return copy(p); },
};
function server() {
  const namespaces = new Map(); let requests = 0;
  return {namespaces, get requests() {return requests}, fetch: async (url, options) => {
    requests++; const {p_sync_key, p_changes} = JSON.parse(options.body);
    assert(url.endsWith('/rest/v1/rpc/clover_sync')); assert.equal(options.headers.apikey, settings.anon_key);
    if (!namespaces.has(p_sync_key)) namespaces.set(p_sync_key, new Map());
    const rows = namespaces.get(p_sync_key);
    for (const row of p_changes) { const key = JSON.stringify([row.kind, row.id]), old = rows.get(key); if (!old || compare(row, old) > 0) rows.set(key, copy(row)); }
    return {ok: true, json: async () => copy([...rows.values()])};
  }};
}
function device(t, network, options = {}) {
  const memory = options.memory || new MemoryStorage();
  const repo = new LearningRepository({local: new LocalStorageAdapter(memory), validators, fetcher: network.fetch, ...options});
  repo.connectRealtime = async () => {}; t.after(() => repo.close());
  return {repo, memory};
}
const review = (id = 's1') => ({pack: {pack_id: 'p1', title: 'Pack', lang: 'ja'}, segment: {id, raw_text: 'そのまま\n保存'}, reviewed_count: 0, review_status: 'new'});

test('local data and pending_queue commit atomically, survive reload; failed write changes neither', t => {
  const network = server(), {repo, memory} = device(t, network);
  repo.initialize([{pack_id:'p1'}]); repo.upsert('review', [review()]);
  const disk = JSON.parse(memory.getItem(STORE_KEY)); assert.equal(disk.pending_queue.length, 2);
  const {repo: reload} = device(t, network, {memory}); assert.equal(reload.values('review')[0].segment.raw_text, 'そのまま\n保存');
  const before = memory.getItem(STORE_KEY); memory.fail = true;
  assert.throws(() => repo.remove('review', [reviewId(review())]), /storageError/);
  assert.equal(memory.getItem(STORE_KEY), before); assert.equal(repo.values('review').length, 1); assert.equal(network.requests, 0);
});

test('two devices converge per item; defaults cannot overwrite edited packs; latest position wins', async t => {
  const network = server(), {repo:a} = device(t, network), {repo:b} = device(t, network);
  a.initialize([{pack_id:'p1', title:'sample'}]); a.upsert('pack', [{pack_id:'p1',title:'edited'}]); a.upsert('review',[review()]);
  a.configure(settings); assert(await a.sync());
  b.initialize([{pack_id:'p1', title:'sample'}]); b.configure(settings); assert(await b.sync()); assert.equal(b.values('pack')[0].title,'edited');
  b.upsert('review',[{...review(), reviewed_count:2, review_status:'done'}]);
  b.upsert('position',[{pack_id:'p1', segment_id:'s1', position_ms:2000,mode:'player',review_mode:false}]);
  await b.sync(); await a.sync(); assert.equal(a.values('review')[0].reviewed_count,2); assert.equal(a.position().position_ms,2000); assert.equal(a.pending().length,0);
});

test('offline deletion/clear beats stale retry, all tombstones remain durable', async t => {
  const network = server(); let online = true;
  const {repo:a} = device(t, network), {repo:b, memory} = device(t, network, {online:()=>online});
  a.initialize([], [review(), review('s2')]); a.configure(settings); await a.sync();
  b.initialize([]); b.configure(settings); await b.sync();
  online=false; b.remove('review',b.values('review').map(reviewId)); assert.equal(await b.sync(),false); assert.equal(b.status.state,'offline');
  const {repo:reload} = device(t, network, {memory, online:()=>online}); assert.equal(reload.values('review').length,0); assert.equal(reload.pending().length,2);
  online=true; await reload.sync(); await a.sync(); assert.equal(a.values('review').length,0);
  // A stale client retries an old item: SQL/transport keeps the newer tombstone.
  const remote = [...network.namespaces.get(settings.sync_key).values()].find(r=>r.kind==='review');
  await network.fetch('/rest/v1/rpc/clover_sync',{headers:{apikey:settings.anon_key},body:JSON.stringify({p_sync_key:settings.sync_key,p_changes:[{...remote,deleted:false,data:review(),updated_at:'1970-01-01T00:00:00.001Z'}]})});
  await a.sync(); assert.equal(a.values('review').length,0); assert(a.snapshot.records.filter(r=>r.kind==='review').every(r=>r.deleted));
});

test('edits during an in-flight exchange stay queued; a retry does not lose the edit', async t => {
  const network=server(); let release;
  const delayed={fetch:async (...args)=>{const response=await network.fetch(...args);await new Promise(resolve=>{release=resolve});return response}};
  const {repo}=device(t,delayed); repo.initialize([{pack_id:'p1',title:'before'}]); repo.configure(settings);
  const pending=repo.sync(); await new Promise(resolve=>setImmediate(resolve));
  repo.upsert('pack',[{pack_id:'p1',title:'during'}]); release(); await pending;
  assert.equal(repo.values('pack')[0].title,'during'); assert.equal(repo.pending().length,1);
  repo.fetcher=network.fetch; await repo.sync(); assert.equal(repo.pending().length,0);
});

test('failed or malformed replies retain the outbox and acknowledge no rows', async t => {
  const network=server(),{repo}=device(t,network); repo.initialize([{pack_id:'p1'}]); repo.configure(settings);
  repo.fetcher=async()=>{throw new Error('offline')}; assert.equal(await repo.sync(),false); assert.equal(repo.pending().length,1);
  repo.fetcher=async()=>({ok:true,json:async()=>[]}); assert.equal(await repo.sync(),false); assert.equal(repo.pending().length,1);
  repo.fetcher=network.fetch; assert(await repo.sync()); assert.equal(repo.pending().length,0);
});

test('configuration switch ignores old response; namespaces stay isolated; disconnect stays local', async t => {
  const network=server();let release;
  const {repo}=device(t,{fetch:async(...args)=>{const response=await network.fetch(...args);await new Promise(resolve=>{release=resolve});return response}});
  repo.initialize([{pack_id:'p1'}]); repo.configure(settings); const flight=repo.sync(); await new Promise(resolve=>setImmediate(resolve));
  repo.configure({...settings,sync_key:'22222222-2222-4222-8222-222222222222'}); release(); assert.equal(await flight,false); assert.equal(repo.pending().length,1);
  repo.fetcher=network.fetch; await repo.sync(); assert.equal(network.namespaces.size,2);
  repo.configure({enabled:false});const count=network.requests; await repo.sync(); assert.equal(network.requests,count); assert.equal(repo.status.state,'local');
});

test('cross-tab union preserves different writes and tombstones without inventing new revisions', t => {
  const network=server(),{repo:a}=device(t,network),{repo:b}=device(t,network);
  a.initialize([]);b.initialize([]);a.upsert('review',[review()]);b.upsert('review',[review('s2')]);
  const aDisk=JSON.stringify(a.snapshot),bDisk=JSON.stringify(b.snapshot);a.receiveStorageEvent(bDisk);b.receiveStorageEvent(aDisk);
  assert.equal(a.values('review').length,2);assert.equal(b.values('review').length,2);
  a.remove('review',[reviewId(review())]);b.receiveStorageEvent(JSON.stringify(a.snapshot));assert.equal(b.values('review').length,1);
});

test('invalid/private settings and corrupt local snapshots fail before network access', t => {
  assert.throws(()=>validateSettings({...settings,url:'http://demo.supabase.co'}),/syncInvalidUrl/);
  assert.throws(()=>validateSettings({...settings,anon_key:'sb_secret_do_not_put_in_browser'}),/syncInvalidKey/);
  assert.throws(()=>validateSettings({...settings,sync_key:'guessable'}),/syncInvalidSyncKey/);
  const memory=new MemoryStorage();memory.setItem(STORE_KEY,'{broken');
  assert.throws(()=>device(t,server(),{memory}),/storageReadError/);assert.equal(memory.getItem(STORE_KEY),'{broken');
});

test('Realtime joins a filtered Postgres Changes channel, ignores echoes and reconnects', () => {
  let socket, pulls=0; const connections=[];
  const adapter=new RealtimeAdapter({settings,channel:'derived-namespace',clientId:'device-A',onChange:()=>pulls++,onConnection:c=>connections.push(c),socketFactory:()=>socket={readyState:1,sent:[],send(value){this.sent.push(JSON.parse(value))},close(){this.readyState=3}}});
  adapter.connect();socket.onopen();const join=socket.sent[0];
  assert.equal(join.payload.config.postgres_changes[0].filter,'sync_key=eq.derived-namespace');
  assert(!JSON.stringify(join).includes(settings.sync_key));
  socket.onmessage({data:JSON.stringify({event:'phx_reply',ref:join.ref,payload:{status:'ok'}})});assert.equal(pulls,1);
  for(const source_client of ['device-A','device-B']) socket.onmessage({data:JSON.stringify({event:'postgres_changes',payload:{data:{record:{sync_key:'derived-namespace',source_client}}}})});
  assert.equal(pulls,2);socket.onclose();assert.equal(connections.at(-1),false);adapter.close();
});

test('identical cross-tab events do not write back; failed settings write leaves connection generation unchanged', t => {
  const {repo,memory}=device(t,server());repo.initialize([{pack_id:'p1'}, {pack_id:'p2'}]);
  const incoming=copy(repo.snapshot); incoming.records.reverse(); incoming.pending_queue.reverse();
  const snapshot=JSON.stringify(incoming);memory.fail=true;
  let notifications=0; repo.subscribe(()=>notifications++);
  assert.doesNotThrow(()=>repo.receiveStorageEvent(snapshot)); assert.equal(notifications,0);
  const generation=repo.generation;
  assert.throws(()=>repo.configure(settings),/storageError/);
  assert.equal(repo.generation,generation);assert.equal(repo.settings().enabled,false);
});
