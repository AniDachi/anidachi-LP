-- Disposable fixtures only. All mutations, including the probe cursor, roll back.
begin;
do $contract$
declare
  owner_id uuid := gen_random_uuid();
  rid text := gen_random_uuid()::text;
  c record;
  result text;
begin
  if has_function_privilege('anon','public.claim_room_recovery_batch_v1()','execute')
    or has_function_privilege('authenticated','public.finish_empty_room_v1(uuid,text,text,timestamptz,timestamptz)','execute')
    then raise exception 'Recovery must be service-only'; end if;
  insert into public.users(id,email,display_name) values(owner_id,owner_id::text||'@example.invalid','Room recovery test');
  select room_record->>'room_id' into strict rid from public.create_room_with_active_session_v5(
    owner_id,'first',null,null,null,null,null,null,null,'recovery','free',4,4,false,false,3,2,
    md5(owner_id::text)||md5(owner_id::text),md5(rid)||md5(rid));
  if not public.confirm_reserved_host_join_v1(owner_id,rid,'first') then raise exception 'Fixture admission failed'; end if;
  if exists(select 1 from public.claim_room_recovery_batch_v1() where "roomId"=rid)
    then raise exception 'Fresh host selected'; end if;
  update public.active_room_sessions set updated_at=now()-interval '5 minutes' where user_id=owner_id;
  select * into strict c from public.claim_room_recovery_batch_v1() where "roomId"=rid;
  if exists(select 1 from public.claim_room_recovery_batch_v1() where "roomId"=rid)
    then raise exception 'Duplicate claim'; end if;
  if public.finish_empty_room_v1(owner_id,rid,'old',c."claimedAt",c."probeAt") <> 'changed'
    or public.finish_empty_room_v1(owner_id,rid,'first',now(),c."probeAt") <> 'changed'
    then raise exception 'Stale claim accepted'; end if;
  insert into public.room_usage_days_v1(room_id,day,cumulative_seconds) values(rid,current_date,37);
  result := public.finish_empty_room_v1(owner_id,rid,'first',c."claimedAt",c."probeAt");
  if result <> 'ambiguous' then raise exception 'Usage evidence ignored'; end if;
  delete from public.room_usage_days_v1 where room_id=rid;
  if public.finish_empty_room_v1(owner_id,rid,'first',c."claimedAt",c."probeAt") <> 'changed'
    then raise exception 'Duplicate refused probe reused'; end if;
  update public.active_room_sessions set recovery_checked_at=null where user_id=owner_id;
  select * into strict c from public.claim_room_recovery_batch_v1() where "roomId"=rid;
  result := public.finish_empty_room_v1(owner_id,rid,'first',c."claimedAt",c."probeAt");
  if result <> 'ended' or not exists(select 1 from public.rooms where room_id=rid and status='ended' and ended_at is not null)
    or exists(select 1 from public.active_room_sessions where room_id=rid)
    or exists(select 1 from public.room_usage_days_v1 where room_id=rid)
    or exists(select 1 from anidachi_room_private.free20_room_bindings where room_id=rid and settled_at is null)
    then raise exception 'Room not cleanly finalized'; end if;
  if public.finish_empty_room_v1(owner_id,rid,'first',c."claimedAt",c."probeAt") <> 'ended'
    then raise exception 'Lost receipt replay failed'; end if;
end $contract$;
rollback;
