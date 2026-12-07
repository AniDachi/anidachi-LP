begin;
set local lock_timeout = '5s';

-- The existing authority decides whether proof is required, including paid
-- accounts and hosts with a bound room. Catching here rolls back its changes
-- exactly as the original exception did. All other failures still propagate.
create function web_pool.context_status(p_owner uuid, p_browser text, p_installation text)
returns jsonb language plpgsql security invoker set search_path = ''
as $$
begin
  return public.read_free20_context_status_v1(p_owner, p_browser, p_installation);
exception when sqlstate 'P0001' then
  if sqlerrm = 'FREE20_CONTEXT_REQUIRED' then
    return jsonb_build_object('challenge', 'FREE20_CONTEXT_REQUIRED');
  end if;
  raise;
end
$$;

-- These existing RPCs run as their caller. Give the pool access only to
-- fixed operations, without granting it table or general service access.
create function web_pool.history_page(p_owner uuid, p_generation bigint, p_limit integer,
  p_version integer, p_at timestamptz, p_id text)
returns jsonb language plpgsql security definer set search_path = '' set timezone = 'UTC'
as $$
begin
  if p_version is null then
    return public.list_watch_history_v3_bounded_page(p_owner, p_generation, p_limit, p_at, p_id);
  end if;
  return public.list_watch_history_v3_provider_page_prime_navigation_v1(
    p_owner, p_generation, p_limit, p_version, p_at, p_id);
end
$$;

create function web_pool.browse_history(p_owner uuid, p_query jsonb, p_scope text)
returns jsonb language sql security definer set search_path = '' set timezone = 'UTC'
as $$
  select public.browse_watch_history_v3_prime_navigation_v1(p_owner, p_query, p_scope)
$$;

-- Inbox reads can reconcile invitation state. Execute precisely one version.
create function web_pool.inbox_page(p_owner uuid, p_now timestamptz, p_at timestamptz,
  p_key text, p_limit integer, p_returnable boolean)
returns jsonb language plpgsql security definer set search_path = '' set timezone = 'UTC'
as $$
begin
  if p_returnable then
    return public.get_account_inbox_page_v3(p_owner, p_now, p_at, p_key, p_limit);
  end if;
  return public.get_account_inbox_page_v2(p_owner, p_now, p_at, p_key, p_limit);
end
$$;

-- Bind UUID arrays instead of repeating long lists in gateway URLs. Keep
-- exact totals (even past the last row), field projections and stable order.
create function web_pool.session_page(p_owner uuid, p_ids uuid[], p_offset integer, p_limit integer)
returns jsonb language sql stable security definer set search_path = '' set timezone = 'UTC'
as $$
  with matched as materialized (
    select s.id, s.provider, s.item_key, s.episode_key, s.client_session_key, s.room_id,
      s.room_generation, s.host_user_id, s.source_generation, s.current_time_seconds,
      s.duration_seconds, s.progress, s.started_at, s.ended_at, s.last_checkpoint_at
    from public.watch_sessions s
    where s.id = any(p_ids) and cardinality(p_ids) <= 100 and s.schema_version = 3
      and (s.room_id is not null or s.client_session_key is not null)
      and exists (select 1 from public.watch_session_participants own
        where own.session_id = s.id and own.user_id = p_owner and own.schema_version = 3)
  ), page as (
    select * from matched order by id limit least(p_limit, 1000) offset p_offset
  )
  select jsonb_build_object('total', (select count(*) from matched),
    'rows', coalesce(jsonb_agg(page order by id), '[]'::jsonb)) from page
$$;

create function web_pool.participant_page(p_owner uuid, p_ids uuid[], p_offset integer, p_limit integer)
returns jsonb language sql stable security definer set search_path = '' set timezone = 'UTC'
as $$
  with matched as materialized (
    select p.session_id, p.user_id, p.schema_version, p.role, p.current_time_seconds,
      p.progress, p.joined_at, p.left_at, p.updated_at
    from public.watch_session_participants p
    where p.session_id = any(p_ids) and cardinality(p_ids) <= 100 and p.schema_version = 3
      and exists (select 1 from public.watch_session_participants own
        where own.session_id = p.session_id and own.user_id = p_owner and own.schema_version = 3)
  ), page as (
    select * from matched order by session_id, joined_at, user_id
    limit least(p_limit, 1000) offset p_offset
  )
  select jsonb_build_object('total', (select count(*) from matched),
    'rows', coalesce(jsonb_agg(page order by session_id, joined_at, user_id), '[]'::jsonb)) from page
$$;

revoke all on function
  web_pool.context_status(uuid,text,text),
  web_pool.history_page(uuid,bigint,integer,integer,timestamptz,text),
  web_pool.browse_history(uuid,jsonb,text),
  web_pool.inbox_page(uuid,timestamptz,timestamptz,text,integer,boolean),
  web_pool.session_page(uuid,uuid[],integer,integer),
  web_pool.participant_page(uuid,uuid[],integer,integer)
from public, anon, authenticated, service_role;
grant execute on function
  web_pool.context_status(uuid,text,text),
  web_pool.history_page(uuid,bigint,integer,integer,timestamptz,text),
  web_pool.browse_history(uuid,jsonb,text),
  web_pool.inbox_page(uuid,timestamptz,timestamptz,text,integer,boolean),
  web_pool.session_page(uuid,uuid[],integer,integer),
  web_pool.participant_page(uuid,uuid[],integer,integer)
to anidachi_web_pool;
commit;
