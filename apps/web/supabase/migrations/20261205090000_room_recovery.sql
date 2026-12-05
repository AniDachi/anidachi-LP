begin;
set local lock_timeout = '5s';

-- Independent scheduling cursor. Never refresh the admission timestamp while
-- probing. Only current assignments carry a cursor, so cleanup is automatic.
alter table public.active_room_sessions add column recovery_checked_at timestamptz;

create function public.claim_room_recovery_batch_v1()
returns table ("roomId" text, "userId" uuid, "role" text, "participantSessionId" text, "claimedAt" timestamptz, "probeAt" timestamptz)
language sql security invoker set search_path = '' as $$
  with candidates as (
    select a.user_id from public.active_room_sessions a
    join public.rooms r on r.room_id=a.room_id
    where ((a.role='host')=(r.host_user_id=a.user_id)) and r.status='live' and r.ended_at is null
      and a.updated_at < now()-interval '60 seconds'
      and (a.recovery_checked_at is null or a.recovery_checked_at < now()-interval '90 seconds')
    order by coalesce(a.recovery_checked_at,a.updated_at), a.user_id
    limit 20 for update of a skip locked
  )
  update public.active_room_sessions a set recovery_checked_at=now()
  from candidates c where a.user_id=c.user_id
  returning a.room_id,a.user_id,a.role,a.participant_session_id,a.updated_at,a.recovery_checked_at
$$;

-- Only the owning Durable Object may request this fallback, after observing
-- an empty, never-initialized runtime twice. A normal metered room must use
-- the existing Worker settlement path. Never estimate or overwrite usage.
create function public.finish_empty_room_v1(p_user_id uuid,p_room_id text,
  p_participant_session_id text,p_claimed_at timestamptz,p_probe_at timestamptz)
returns text language plpgsql security definer set search_path='' as $$
declare r public.rooms%rowtype;
begin
  perform 1 from public.users where id=p_user_id for no key update;
  select * into r from public.rooms where room_id=p_room_id for update;
  if not found or r.host_user_id is distinct from p_user_id then return 'changed'; end if;
  if r.status='ended' then return 'ended'; end if;
  if r.status <> 'live' or r.ended_at is not null or not exists (
    select 1 from public.active_room_sessions a where a.room_id=p_room_id
      and a.user_id=p_user_id and a.role='host' and a.participant_session_id=p_participant_session_id
      and a.updated_at=p_claimed_at and a.recovery_checked_at=p_probe_at and a.updated_at < now()-interval '60 seconds' for update
  ) then return 'changed'; end if;
  -- Consume this probe under the same lock, including an ambiguous refusal.
  -- A delayed duplicate cannot act after the Worker unblocks admissions.
  update public.active_room_sessions set recovery_checked_at=clock_timestamp() where user_id=p_user_id;
  if exists(select 1 from public.active_room_sessions where room_id=p_room_id and user_id<>p_user_id)
    or exists(select 1 from public.room_members where room_id=p_room_id)
    or exists(select 1 from public.room_usage_days_v1 where room_id=p_room_id)
    or exists(select 1 from public.room_hosting_cutover_outbox where room_id=p_room_id and finalized_at is null)
    or exists(select 1 from public.free20_room_refresh_outbox where room_id=p_room_id and revision>completed_revision)
  then return 'ambiguous'; end if;
  perform public.finalize_room_usage(p_room_id,now(),(now() at time zone 'UTC')::date,0);
  return 'ended';
end $$;

revoke all on function public.claim_room_recovery_batch_v1(),public.finish_empty_room_v1(uuid,text,text,timestamptz,timestamptz) from public,anon,authenticated;
grant execute on function public.claim_room_recovery_batch_v1(),public.finish_empty_room_v1(uuid,text,text,timestamptz,timestamptz) to service_role;
commit;
