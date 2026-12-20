-- 1. Run this entire file in Supabase Dashboard > SQL Editor as postgres.
-- 2. Put the project URL, anon/publishable key and the SAME random UUID sync_key
--    in every device's Settings. No login and no service_role key are required.
-- sync_key below is SHA-256(raw sync_key), never the bearer secret itself.
-- Composite keys prevent identical sample/segment IDs from colliding across users.
-- owner_id is reserved for a future Auth migration; see docs/SYNC.md.
create table if not exists public.clover_user_packs (
  sync_key text not null,
  id text not null,
  payload jsonb not null,
  updated_at timestamptz not null,
  deleted_at timestamptz,
  revision uuid not null,
  owner_id uuid references auth.users(id),
  primary key (sync_key, id)
);
create table if not exists public.clover_review_queue (
  sync_key text not null,
  id text not null,
  pack_id text not null,
  segment_id text not null,
  payload jsonb not null,
  reviewed_count integer not null default 0 check (reviewed_count >= 0),
  review_status text not null default 'new' check (review_status in ('new', 'learning', 'done')),
  updated_at timestamptz not null,
  deleted_at timestamptz,
  revision uuid not null,
  owner_id uuid references auth.users(id),
  primary key (sync_key, id)
);
create table if not exists public.clover_sync_state (
  sync_key text primary key,
  last_pack_id text,
  last_segment_id text,
  payload jsonb not null,
  updated_at timestamptz not null,
  deleted_at timestamptz,
  revision uuid not null,
  owner_id uuid references auth.users(id)
);
-- Only this data-free notification table is readable by anon / Realtime.
-- A public channel identifier cannot be used as the secret in the data RPC.
create table if not exists public.clover_sync_signals (
  sync_key text primary key,
  updated_at timestamptz not null default now(),
  source_client uuid
);

alter table public.clover_user_packs enable row level security;
alter table public.clover_review_queue enable row level security;
alter table public.clover_sync_state enable row level security;
alter table public.clover_sync_signals enable row level security;
revoke all on public.clover_user_packs, public.clover_review_queue, public.clover_sync_state, public.clover_sync_signals from public, anon, authenticated;
grant select on public.clover_sync_signals to anon, authenticated;
drop policy if exists clover_signal_read on public.clover_sync_signals;
create policy clover_signal_read on public.clover_sync_signals for select to anon, authenticated using (true);
-- No anon SELECT policy is granted on packs, reviews or playback state.
-- A Realtime filter alone would NOT protect those rows against enumeration.

create or replace function public.clover_sync(p_sync_key text, p_changes jsonb default '[]'::jsonb, p_client_id uuid default null)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  namespace text;
  item jsonb;
  stamp timestamptz;
  rev uuid;
  removed timestamptz;
  affected integer;
  changed boolean := false;
  result jsonb;
begin
  if p_sync_key is null or p_sync_key !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
     or p_sync_key = '00000000-0000-0000-0000-000000000000'
     or p_changes is null or jsonb_typeof(p_changes) <> 'array'
     or jsonb_array_length(p_changes) > 50000 or octet_length(p_changes::text) > 5242880 then
    raise exception 'Invalid sync request';
  end if;
  namespace := encode(sha256(convert_to(p_sync_key, 'UTF8')), 'hex');
  for item in select value from jsonb_array_elements(p_changes) loop
    if item->>'kind' is null or item->>'kind' not in ('pack', 'review', 'position')
       or item->>'id' is null or length(item->>'id') not between 1 and 500
       or item->>'updated_at' is null or item->>'revision' is null
       or jsonb_typeof(item->'deleted') is distinct from 'boolean'
       or (not (item->>'deleted')::boolean and jsonb_typeof(item->'data') is distinct from 'object') then
      raise exception 'Invalid sync record';
    end if;
    stamp := (item->>'updated_at')::timestamptz;
    rev := (item->>'revision')::uuid;
    removed := case when (item->>'deleted')::boolean then stamp else null end;
    if item->>'kind' = 'pack' then
      insert into public.clover_user_packs as existing (sync_key, id, payload, updated_at, deleted_at, revision)
      values (namespace, item->>'id', coalesce(nullif(item->'data', 'null'::jsonb), '{}'::jsonb), stamp, removed, rev)
      on conflict (sync_key, id) do update set payload = excluded.payload, updated_at = excluded.updated_at, deleted_at = excluded.deleted_at, revision = excluded.revision
      where (excluded.updated_at, excluded.revision) > (existing.updated_at, existing.revision);
    elsif item->>'kind' = 'review' then
      insert into public.clover_review_queue as existing (sync_key, id, pack_id, segment_id, payload, reviewed_count, review_status, updated_at, deleted_at, revision)
      values (namespace, item->>'id', coalesce(item#>>'{data,pack,pack_id}', ''), coalesce(item#>>'{data,segment,id}', ''), coalesce(nullif(item->'data', 'null'::jsonb), '{}'::jsonb), coalesce((item#>>'{data,reviewed_count}')::integer, 0), coalesce(item#>>'{data,review_status}', 'new'), stamp, removed, rev)
      on conflict (sync_key, id) do update set pack_id = excluded.pack_id, segment_id = excluded.segment_id, payload = excluded.payload, reviewed_count = excluded.reviewed_count, review_status = excluded.review_status, updated_at = excluded.updated_at, deleted_at = excluded.deleted_at, revision = excluded.revision
      where (excluded.updated_at, excluded.revision) > (existing.updated_at, existing.revision);
    else
      if item->>'id' <> 'last' then raise exception 'Invalid state ID'; end if;
      insert into public.clover_sync_state as existing (sync_key, last_pack_id, last_segment_id, payload, updated_at, deleted_at, revision)
      values (namespace, item#>>'{data,pack_id}', item#>>'{data,segment_id}', coalesce(nullif(item->'data', 'null'::jsonb), '{}'::jsonb), stamp, removed, rev)
      on conflict (sync_key) do update set last_pack_id = excluded.last_pack_id, last_segment_id = excluded.last_segment_id, payload = excluded.payload, updated_at = excluded.updated_at, deleted_at = excluded.deleted_at, revision = excluded.revision
      where (excluded.updated_at, excluded.revision) > (existing.updated_at, existing.revision);
    end if;
    get diagnostics affected = row_count;
    changed := changed or affected > 0;
  end loop;
  -- A pull/identical retry does not produce another event: no echo feedback loop.
  if changed then
    insert into public.clover_sync_signals (sync_key, updated_at, source_client)
    values (namespace, clock_timestamp(), p_client_id)
    on conflict (sync_key) do update set updated_at = excluded.updated_at, source_client = excluded.source_client;
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'kind', kind, 'id', id, 'data', case when deleted_at is null then payload else null end,
    'updated_at', to_char(updated_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'revision', revision, 'deleted', deleted_at is not null
  ) order by kind, id), '[]'::jsonb) into result from (
    select 'pack'::text as kind, id, payload, updated_at, deleted_at, revision from public.clover_user_packs where sync_key = namespace
    union all
    select 'review', id, payload || jsonb_build_object('reviewed_count', reviewed_count, 'review_status', review_status), updated_at, deleted_at, revision from public.clover_review_queue where sync_key = namespace
    union all
    select 'position', 'last', payload || jsonb_build_object('pack_id', last_pack_id, 'segment_id', last_segment_id), updated_at, deleted_at, revision from public.clover_sync_state where sync_key = namespace
  ) as all_records;
  return result;
end;
$$;
revoke all on function public.clover_sync(text, jsonb, uuid) from public;
grant execute on function public.clover_sync(text, jsonb, uuid) to anon, authenticated;

-- Realtime Postgres Changes publishes safe notifications, NOT private payloads.
alter table public.clover_sync_signals replica identity full;
do $$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'clover_sync_signals') then
    alter publication supabase_realtime add table public.clover_sync_signals;
  end if;
end;
$$;
-- Future Auth: associate owner_id in a trusted server-side migration after
-- proving possession of sync_key, then grant authenticated CRUD and owner-only
-- policies USING/WITH CHECK (owner_id = (select auth.uid())). Never give anon
-- direct access to the private tables, and never put service_role in this app.
