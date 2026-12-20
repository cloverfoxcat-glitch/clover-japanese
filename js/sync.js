/* Local-first storage. One durable write commits data and its outbox together.
 * Server protocol: docs/supabase_sync.sql. No Supabase SDK or build step required.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CloverStorage = api;
})(globalThis, () => {
  'use strict';
  const STORE_KEY = 'clover.store.v2';
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const clone = value => JSON.parse(JSON.stringify(value));
  const keyOf = row => JSON.stringify([row.kind, row.id]);
  const compare = (a, b) => a.updated_at.localeCompare(b.updated_at) || a.revision.localeCompare(b.revision);
  const snapshotSignature = value => JSON.stringify({...value, records: [...value.records].sort((a, b) => keyOf(a).localeCompare(keyOf(b))), pending_queue: [...value.pending_queue].sort()});
  const reviewId = item => JSON.stringify([item.pack.pack_id, item.segment.id]);
  class StorageError extends Error { constructor(code) { super(code); this.code = code; } }
  class LocalStorageAdapter {
    constructor(storage = globalThis.localStorage) { this.storage = storage; }
    read(key, fallback) {
      try { const value = this.storage.getItem(key); return value === null ? fallback : JSON.parse(value); }
      catch { throw new StorageError('storageReadError'); }
    }
    write(key, data) {
      try { this.storage.setItem(key, JSON.stringify(data)); }
      catch { throw new StorageError('storageError'); }
    }
  }
  function validateSettings(settings) {
    if (!settings?.enabled) return {enabled: false};
    let url;
    try { url = new URL(settings.url); } catch { throw new StorageError('syncInvalidUrl'); }
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || !['', '/'].includes(url.pathname)) throw new StorageError('syncInvalidUrl');
    const anon_key = String(settings.anon_key || '').trim();
    if (anon_key.length < 20 || /\s/.test(anon_key) || anon_key.startsWith('sb_secret_')) throw new StorageError('syncInvalidKey');
    if (anon_key.split('.').length === 3) {
      try {
        const part = anon_key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(atob(part));
        if (payload.role !== 'anon') throw new StorageError('syncInvalidKey');
      } catch { throw new StorageError('syncInvalidKey'); }
    }
    const sync_key = String(settings.sync_key || '').trim().toLowerCase();
    if (!UUID.test(sync_key) || sync_key === '00000000-0000-0000-0000-000000000000') throw new StorageError('syncInvalidSyncKey');
    return {enabled: true, url: url.origin, anon_key, sync_key};
  }
  class SupabaseSyncAdapter {
    constructor(settings, fetcher = globalThis.fetch.bind(globalThis)) { this.settings = validateSettings(settings); this.fetcher = fetcher; }
    async exchange(rows, signal) {
      const {url, anon_key, sync_key} = this.settings;
      const headers = {'Content-Type': 'application/json', apikey: anon_key};
      // Publishable keys are not JWTs; Supabase requires only apikey for them.
      if (!anon_key.startsWith('sb_publishable_')) headers.Authorization = `Bearer ${anon_key}`;
      const response = await this.fetcher(`${url}/rest/v1/rpc/clover_sync`, {
        method: 'POST', headers, signal,
        body: JSON.stringify({p_sync_key: sync_key, p_changes: rows, p_client_id: this.clientId || null}),
      });
      if (!response.ok) throw new StorageError([401, 403].includes(response.status) ? 'syncAccessError' : 'syncNetworkError');
      const result = await response.json();
      if (!Array.isArray(result)) throw new StorageError('syncDataError');
      return result;
    }
  }
  class RealtimeAdapter {
    constructor({settings, channel, clientId, onChange, onConnection, socketFactory = url => new WebSocket(url)}) {
      Object.assign(this, {settings, channel, clientId, onChange, onConnection, socketFactory});
      this.closed = false; this.ref = 0; this.socket = null; this.attempt = 0;
    }
    connect() {
      if (this.closed || this.socket && this.socket.readyState < 2) return;
      clearTimeout(this.retry);
      const url = this.settings.url.replace(/^https:/, 'wss:') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(this.settings.anon_key) + '&vsn=1.0.0';
      try { this.socket = this.socketFactory(url); } catch { this.reconnect(); return; }
      const socket = this.socket; this.topic = 'realtime:clover:' + this.channel;
      socket.onopen = () => {
        const payload = {config: {broadcast: {self: false}, presence: {key: ''}, postgres_changes: [{event: '*', schema: 'public', table: 'clover_sync_signals', filter: 'sync_key=eq.' + this.channel}]}};
        if (!this.settings.anon_key.startsWith('sb_publishable_')) payload.access_token = this.settings.anon_key;
        this.joinRef = this.send('phx_join', payload);
        this.joinTimeout = setTimeout(() => this.reconnect(), 10000);
      };
      socket.onmessage = event => {
        if (socket !== this.socket) return;
        let message; try { message = JSON.parse(event.data); } catch { return; }
        if (message.event === 'phx_reply' && message.ref === this.joinRef) {
          if (message.payload?.status !== 'ok') { this.reconnect(); return; }
          clearTimeout(this.joinTimeout); this.attempt = 0; this.lastHeartbeat = Date.now();
          clearInterval(this.heartbeat);
          this.heartbeat = setInterval(() => {
            if (Date.now() - this.lastHeartbeat > 55000) { this.reconnect(); return; }
            this.heartbeatRef = this.send('heartbeat', {}, 'phoenix');
          }, 25000);
          this.onConnection(true); this.onChange();
        } else if (message.event === 'phx_reply' && message.ref === this.heartbeatRef) this.lastHeartbeat = Date.now();
        else if (message.event === 'postgres_changes') {
          const record = message.payload?.data?.record;
          if (record?.sync_key === this.channel && record.source_client !== this.clientId) this.onChange();
        } else if (['phx_error', 'phx_close'].includes(message.event) || message.event === 'system' && message.payload?.status === 'error') this.reconnect();
      };
      socket.onclose = () => { if (socket === this.socket) this.reconnect(); };
      socket.onerror = () => { if (socket === this.socket) this.reconnect(); };
    }
    send(event, payload, topic = this.topic) {
      const ref = String(++this.ref);
      if (this.socket?.readyState === 1) this.socket.send(JSON.stringify({topic, event, payload, ref}));
      return ref;
    }
    reconnect() {
      clearInterval(this.heartbeat); clearTimeout(this.joinTimeout); clearTimeout(this.retry);
      const socket = this.socket; this.socket = null;
      if (socket) { socket.onopen = null; socket.onclose = null; socket.onerror = null; socket.onmessage = null; try { socket.close(); } catch { /* Already closed. */ } }
      this.onConnection(false);
      if (!this.closed) this.retry = setTimeout(() => this.connect(), Math.min(30000, 1000 * 2 ** Math.min(this.attempt++, 5)));
      this.retry?.unref?.();
    }
    close() { this.closed = true; this.reconnect(); }
  }
  class LearningRepository {
    constructor({local = new LocalStorageAdapter(), validators, fetcher, now = Date.now, uuid = () => crypto.randomUUID(), online = () => globalThis.navigator?.onLine !== false} = {}) {
      this.local = local; this.validators = validators; this.fetcher = fetcher; this.now = now; this.uuid = uuid; this.online = online;
      this.listeners = new Set(); this.statusListeners = new Set(); this.realtimeListeners = new Set(); this.clientId = this.uuid(); this.timer = null; this.flight = null; this.generation = 0; this.failures = 0;
      this.snapshot = this.validateSnapshot(this.local.read(STORE_KEY, {version: 2, initialized: false, records: [], settings: {enabled: false}}));
      this.status = {state: 'local', pending: this.pending().length};
    }
    validateRow(row) {
      if (!row || !['pack', 'review', 'position'].includes(row.kind) || typeof row.id !== 'string' || !row.id || row.id.length > 500 || !UUID.test(row.revision) || typeof row.deleted !== 'boolean') throw new StorageError('syncDataError');
      const date = new Date(row.updated_at);
      if (!Number.isFinite(date.getTime())) throw new StorageError('syncDataError');
      const data = row.deleted ? null : this.validators[row.kind](row.data);
      if (!row.deleted && ((row.kind === 'pack' && data.pack_id !== row.id) || (row.kind === 'review' && reviewId(data) !== row.id) || (row.kind === 'position' && row.id !== 'last'))) throw new StorageError('syncDataError');
      return {kind: row.kind, id: row.id, updated_at: date.toISOString(), revision: row.revision.toLowerCase(), deleted: row.deleted, data, dirty: row.dirty === true};
    }
    validateSnapshot(value) {
      if (value?.version !== 2 || !Array.isArray(value.records) || value.records.length > 50000) throw new StorageError('storageReadError');
      const records = value.records.map(row => this.validateRow(row));
      if (new Set(records.map(keyOf)).size !== records.length) throw new StorageError('storageReadError');
      return {version: 2, initialized: !!value.initialized, records, settings: validateSettings(value.settings), pending_queue: records.filter(row => row.dirty).map(keyOf)};
    }
    subscribe(callback) { this.listeners.add(callback); return () => this.listeners.delete(callback); }
    onStatus(callback) { this.statusListeners.add(callback); callback(this.status); return () => this.statusListeners.delete(callback); }
    report(state, error = '') {
      this.status = {state, error, pending: this.pending().length};
      this.statusListeners.forEach(fn => fn(this.status));
    }
    onRealtime(callback) { this.realtimeListeners.add(callback); return () => this.realtimeListeners.delete(callback); }
    async connectRealtime() {
      if (!this.snapshot.settings.enabled || typeof globalThis.WebSocket === 'undefined' || this.realtime || this.connecting) return;
      this.connecting = true; const generation = this.generation;
      try {
        const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(this.snapshot.settings.sync_key));
        if (generation !== this.generation) return;
        const channel = Array.from(new Uint8Array(digest), value => value.toString(16).padStart(2, '0')).join('');
        this.realtime = new RealtimeAdapter({settings: this.settings(), channel, clientId: this.clientId,
          onConnection: connected => this.realtimeListeners.forEach(fn => fn(connected)),
          onChange: () => {
            if (this.flight) this.flight.finally(() => { if (generation === this.generation) this.schedule(100); });
            else this.schedule(100);
          },
        });
        this.realtime.connect();
      } catch { this.realtimeListeners.forEach(fn => fn(false)); }
      finally { if (generation === this.generation) this.connecting = false; }
    }
    resetRealtime() { this.realtime?.close(); this.realtime = null; this.connecting = false; }
    settings() { return clone(this.snapshot.settings); }
    values(kind) { return clone(this.snapshot.records.filter(row => row.kind === kind && !row.deleted).map(row => row.data)); }
    position() { return this.values('position')[0] || null; }
    pending() { return this.snapshot.records.filter(row => row.dirty); }
    // Read again before committing so another tab's completed write is included.
    refresh() { this.snapshot = this.mergeSnapshots(this.snapshot, this.validateSnapshot(this.local.read(STORE_KEY, this.snapshot))); }
    mergeSnapshots(a, b) {
      const map = new Map(a.records.map(row => [keyOf(row), row]));
      for (const row of b.records) {
        const previous = map.get(keyOf(row));
        if (!previous || compare(row, previous) >= 0) map.set(keyOf(row), row);
      }
      const records = [...map.values()];
      return {...b, records, pending_queue: records.filter(row => row.dirty).map(keyOf), initialized: a.initialized || b.initialized};
    }
    write(next, notify = false) {
      next = {...next, pending_queue: next.records.filter(row => row.dirty).map(keyOf)};
      this.local.write(STORE_KEY, next); this.snapshot = next;
      if (notify) this.listeners.forEach(fn => fn());
    }
    timestamp() {
      const latest = Math.max(0, ...this.snapshot.records.map(row => Date.parse(row.updated_at)));
      return new Date(Math.max(this.now(), latest + 1)).toISOString();
    }
    initialize(packs, reviews = [], legacyPackIds = []) {
      this.refresh(); if (this.snapshot.initialized) return;
      const stamp = this.timestamp();
      const records = [
        ...packs.map(data => this.validateRow({kind: 'pack', id: data.pack_id, data, updated_at: legacyPackIds.includes(data.pack_id) ? '1970-01-01T00:00:00.001Z' : '1970-01-01T00:00:00.000Z', revision: this.uuid(), deleted: false, dirty: true})),
        ...reviews.map(data => this.validateRow({kind: 'review', id: reviewId(data), data, updated_at: '1970-01-01T00:00:00.001Z', revision: this.uuid(), deleted: false, dirty: true})),
      ];
      this.write({...this.snapshot, initialized: true, records});
    }
    commit(upserts = [], removals = []) {
      this.refresh();
      const stamp = this.timestamp(); let changed = false;
      const map = new Map(this.snapshot.records.map(row => [keyOf(row), row]));
      for (const {kind, id} of removals) {
        const key = keyOf({kind, id}), old = map.get(key);
        if (old && !old.deleted) { map.set(key, {...old, data: null, deleted: true, dirty: true, updated_at: stamp, revision: this.uuid()}); changed = true; }
      }
      for (const {kind, data: input} of upserts) {
        const data = this.validators[kind](input);
        const id = kind === 'pack' ? data.pack_id : kind === 'review' ? reviewId(data) : 'last';
        const key = keyOf({kind, id}), old = map.get(key);
        if (!old || old.deleted || JSON.stringify(old.data) !== JSON.stringify(data)) {
          map.set(key, {kind, id, data: clone(data), updated_at: stamp, revision: this.uuid(), deleted: false, dirty: true}); changed = true;
        }
      }
      if (changed) { this.write({...this.snapshot, records: [...map.values()]}); this.schedule(800); }
      return changed;
    }
    upsert(kind, items) { return this.commit(items.map(data => ({kind, data}))); }
    remove(kind, ids) { return this.commit([], ids.map(id => ({kind, id}))); }
    configure(settings) {
      settings = validateSettings(settings); this.refresh();
      // Commit settings before replacing the live connection, so quota errors
      // leave the existing connection and data intact.
      const records = this.snapshot.records.map(row => ({...row, dirty: true}));
      this.write({...this.snapshot, settings, records});
      this.controller?.abort(); this.generation++; this.flight = null; this.resetRealtime();
      clearTimeout(this.timer); this.failures = 0;
      this.report(settings.enabled ? 'pending' : 'local');
      this.schedule(0);
    }
    schedule(delay = 30000) {
      clearTimeout(this.timer);
      if (!this.snapshot.settings.enabled) { this.report('local'); return; }
      if (!this.online()) { this.report('offline'); return; }
      if (this.pending().length && !this.flight) this.report('pending');
      this.timer = setTimeout(() => { void this.sync(); }, delay);
      this.timer.unref?.();
    }
    sync() {
      if (this.flight) return this.flight;
      try { this.refresh(); } catch (error) { this.report('error', error.code || 'storageReadError'); return Promise.resolve(false); }
      if (!this.snapshot.settings.enabled) { this.report('local'); return Promise.resolve(false); }
      if (!this.online()) { this.report('offline'); return Promise.resolve(false); }
      void this.connectRealtime();
      const generation = this.generation;
      this.flight = this.exchange(generation).finally(() => { if (generation === this.generation) this.flight = null; });
      return this.flight;
    }
    async exchange(generation) {
      this.report('syncing');
      const controller = new AbortController(); this.controller = controller;
      const timeout = setTimeout(() => controller.abort(), 15000);
      try {
        const sent = this.pending().map(({dirty, ...row}) => row);
        const transport = new SupabaseSyncAdapter(this.snapshot.settings, this.fetcher); transport.clientId = this.clientId;
        const remote = await transport.exchange(sent, controller.signal);
        if (generation !== this.generation) return false;
        // Validate the complete reply before acknowledging any durable queue item.
        const received = remote.map(row => this.validateRow({...row, dirty: false}));
        if (new Set(received.map(keyOf)).size !== received.length) throw new StorageError('syncDataError');
        const acknowledged = new Map(received.map(row => [keyOf(row), row]));
        for (const row of sent) {
          if (!acknowledged.has(keyOf(row)) || compare(acknowledged.get(keyOf(row)), row) < 0) throw new StorageError('syncDataError');
        }
        this.refresh();
        const map = new Map(this.snapshot.records.map(row => [keyOf(row), row])); let changed = false;
        for (const row of received) {
          const old = map.get(keyOf(row));
          if (!old || compare(row, old) > 0) { map.set(keyOf(row), row); changed = true; }
          else if (compare(row, old) === 0) map.set(keyOf(row), {...old, dirty: false});
        }
        this.write({...this.snapshot, records: [...map.values()]}, changed);
        this.failures = 0; this.report(this.pending().length ? 'pending' : 'synced');
        this.schedule(this.pending().length ? 800 : 30000);
        return true;
      } catch (error) {
        if (generation !== this.generation) return false;
        this.failures++;
        this.report(this.online() ? 'error' : 'offline', error.code || 'syncNetworkError');
        clearTimeout(this.timer);
        this.timer = setTimeout(() => { void this.sync(); }, Math.min(300000, 3000 * 2 ** Math.min(this.failures - 1, 7)));
        this.timer.unref?.();
        return false;
      } finally { clearTimeout(timeout); }
    }
    receiveStorageEvent(value) {
      if (!value) return;
      const incoming = this.validateSnapshot(JSON.parse(value));
      const previousSettings = JSON.stringify(this.snapshot.settings);
      const previousSignature = snapshotSignature(this.snapshot);
      const next = this.mergeSnapshots(this.snapshot, incoming);
      // Heal concurrent localStorage snapshots instead of dropping different records.
      if (snapshotSignature(next) !== snapshotSignature(incoming)) this.local.write(STORE_KEY, next);
      this.snapshot = next;
      if (previousSignature === snapshotSignature(next)) return;
      if (previousSettings !== JSON.stringify(next.settings)) { this.controller?.abort(); this.generation++; this.flight = null; this.resetRealtime(); }
      this.listeners.forEach(fn => fn()); this.schedule(800);
    }
    close() { clearTimeout(this.timer); this.controller?.abort(); this.generation++; this.resetRealtime(); }
  }
  return {STORE_KEY, LocalStorageAdapter, SupabaseSyncAdapter, RealtimeAdapter, LearningRepository, StorageError, validateSettings, compare, reviewId};
});
