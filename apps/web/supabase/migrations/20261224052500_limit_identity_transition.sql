-- Optional, additive bridge. Drain v1 writers before enabling import.
-- Source hashes are opaque and service-only. Never combine independent buckets.
create function public.resolve_room_code_v2(
  p_code text, p_network text, p_previous_network text
) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_code is null or p_code !~ '^[0-9]{6}$'
    or p_network is null or p_network !~ '^[a-f0-9]{64}$'
    or p_previous_network is null or p_previous_network !~ '^[a-f0-9]{64}$'
    or p_network = p_previous_network then
    raise exception 'INVALID_LIMIT_TRANSITION';
  end if;
  -- Seed each live window once, preserving its deadline. Only v1 charges
  -- the actual attempt, including both shared global limits.
  insert into room_codes.attempts(bucket, expires_at, hits)
    select split_part(bucket, ':', 1) || ':' || p_network, expires_at, hits
    from room_codes.attempts
    where bucket in ('minute:' || p_previous_network, 'hour:' || p_previous_network)
      and expires_at > now()
    order by bucket desc
    on conflict (bucket) do nothing;
  return public.resolve_room_code_v1(p_code, p_network);
end;
$$;

create function public.submit_uninstall_feedback_v2(
  p_submission_id uuid, p_actor_hash text, p_user_id uuid, p_reason text, p_note text,
  p_previous_actor_hash text
) returns text language plpgsql security definer set search_path = ''
set lock_timeout = '5s' set statement_timeout = '10s' as $$
declare
  prior text;
  result text;
begin
  if p_submission_id is null or p_actor_hash is null or p_actor_hash !~ '^[a-f0-9]{64}$'
    or (p_previous_actor_hash is not null and
      (p_previous_actor_hash !~ '^[a-f0-9]{64}$' or p_actor_hash = p_previous_actor_hash)) then
    raise exception 'INVALID_LIMIT_TRANSITION';
  end if;
  if p_previous_actor_hash is not null then
    insert into public.uninstall_feedback_windows(actor_hash, window_start, admissions)
      select p_actor_hash, window_start, admissions from public.uninstall_feedback_windows
      where actor_hash = p_previous_actor_hash and window_start = date_trunc('hour', clock_timestamp())
      on conflict (actor_hash, window_start) do nothing;
  end if;
  -- Match v1's per-submission lock. Only v1 can validate identical ownership
  -- and payload. A duplicate never consumes an admission or emits a new event.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('uninstall-feedback:' || p_submission_id::text, 0));
  select actor_hash into prior from public.uninstall_feedback
    where submission_id = p_submission_id;
  if found then
    result := public.submit_uninstall_feedback_v1(
      p_submission_id, case when prior = p_previous_actor_hash then prior else p_actor_hash end,
      p_user_id, p_reason, p_note);
    if result is distinct from 'saved' then raise exception 'FEEDBACK_UNCONFIRMED'; end if;
    if prior = p_previous_actor_hash then
      update public.uninstall_feedback set actor_hash = p_actor_hash
        where submission_id = p_submission_id and actor_hash = prior;
      if not found then raise exception 'FEEDBACK_UNCONFIRMED'; end if;
    end if;
    return 'already_saved';
  end if;
  return public.submit_uninstall_feedback_v1(
    p_submission_id, p_actor_hash, p_user_id, p_reason, p_note);
end;
$$;

revoke all on function public.resolve_room_code_v2(text,text,text),
  public.submit_uninstall_feedback_v2(uuid,text,uuid,text,text,text)
  from public, anon, authenticated;
grant execute on function public.resolve_room_code_v2(text,text,text),
  public.submit_uninstall_feedback_v2(uuid,text,uuid,text,text,text) to service_role;
