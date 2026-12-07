begin;
set local lock_timeout = '5s';

-- No login or password on migration. Only the selected deployment may opt in.
create role anidachi_web_pool nologin noinherit connection limit 8;
alter role anidachi_web_pool set statement_timeout = '10s';
alter role anidachi_web_pool set lock_timeout = '5s';
alter role anidachi_web_pool set idle_in_transaction_session_timeout = '10s';
alter role anidachi_web_pool set search_path = pg_catalog;

-- Keep these projections outside the Data API. Never expose full account rows.
create schema web_pool;
revoke all on schema web_pool from public, anon, authenticated, service_role;

create function web_pool.identity_by_id(p_id uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select to_jsonb(t) from (
    select id, email, display_name, avatar_url, plan from public.users where id = p_id
  ) as t
$$;

create function web_pool.profile_by_id(p_id uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select to_jsonb(t) from (
    select user_id, handle, display_name, avatar_url from public.profiles where user_id = p_id
  ) as t
$$;

create function web_pool.settings_by_id(p_id uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select to_jsonb(t) from (
    select history_generation, write_schema_version, youtube_history_enabled
    from public.user_watch_settings where user_id = p_id
  ) as t
$$;

revoke all on all functions in schema web_pool from public, anon, authenticated, service_role;
grant usage on schema web_pool, public to anidachi_web_pool;
grant execute on function web_pool.identity_by_id(uuid), web_pool.profile_by_id(uuid),
  web_pool.settings_by_id(uuid), public.resolve_watch_history_access_v1(uuid),
  public.check_personal_history_operation_v1(uuid, text),
  public.read_free20_context_status_v1(uuid, text, text),
  public.consume_trial_action_rate_limit_v1(uuid, text) to anidachi_web_pool;

commit;
