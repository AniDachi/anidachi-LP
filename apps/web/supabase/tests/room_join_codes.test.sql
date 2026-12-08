begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(1);
do $test$
declare
  owner_id uuid := '71b74e12-5424-4e40-b764-92f418de1201';
  guest_id uuid := '71b74e12-5424-4e40-b764-92f418de1202';
  first_room text;
  second_room text;
  first_code text;
  owner_browser text := replace(gen_random_uuid()::text,'-','') || repeat('1',32);
  owner_install text := replace(gen_random_uuid()::text,'-','') || repeat('2',32);
  guest_browser text := replace(gen_random_uuid()::text,'-','') || repeat('3',32);
  guest_install text := replace(gen_random_uuid()::text,'-','') || repeat('4',32);
  network text := repeat('a',64);
begin
  if has_function_privilege('anon','public.resolve_room_code_v1(text,text)','execute')
    or has_function_privilege('authenticated','public.issue_room_code_v1(text,uuid)','execute')
    or not has_function_privilege('service_role','public.issue_room_code_v1(text,uuid)','execute')
    or has_schema_privilege('authenticated','room_codes','usage') then
    raise exception 'unexpected grants';
  end if;
  insert into public.users(id,email,display_name) values
    (owner_id,'code-owner@example.invalid','Owner'),(guest_id,'code-guest@example.invalid','Guest');
  -- Use the same admission and confirmation as the extension, including the
  -- browser and installation markers required on protected Free rooms.
  select room_record->>'room_id' into first_room from public.create_room_with_active_session_v5(
    owner_id,'test-host',null,null,null,null,null,null,null,'code-test','free',
    4,4,false,false,3,2,owner_browser,owner_install);
  if first_room is null or not public.confirm_reserved_host_join_v1(owner_id,first_room,'test-host')
    then raise exception 'first room not confirmed'; end if;
  update public.rooms set lobby_provider='netflix' where room_id=first_room;
  if public.issue_room_code_v1(first_room,guest_id) is not null then raise exception 'nonmember'; end if;
  first_code := public.issue_room_code_v1(first_room,owner_id);
  if first_code is null or first_code !~ '^[0-9]{6}$' then raise exception 'missing code'; end if;
  insert into public.room_members(room_id,user_id) values (first_room,guest_id);
  perform public.claim_active_room_session_v5(guest_id,first_room,'member','test-guest',3,2,guest_browser,guest_install);
  if public.issue_room_code_v1(first_room,guest_id) is distinct from first_code then raise exception 'different codes'; end if;
  perform public.release_active_room_session_v1(guest_id,first_room,'test-guest');
  if public.issue_room_code_v1(first_room,guest_id) is not null then raise exception 'former member'; end if;
  update room_codes.aliases set code='000123' where room_id=first_room;
  select room_record->>'room_id' into second_room from public.create_room_with_active_session_v5(
    guest_id,'test-second',null,null,null,null,null,null,null,'code-second','free',
    4,4,false,false,3,2,guest_browser,guest_install);
  if second_room is null or public.issue_room_code_v1(second_room,guest_id) is not null then raise exception 'unconfirmed room'; end if;
  if not public.confirm_reserved_host_join_v1(guest_id,second_room,'test-second')
    then raise exception 'second room not confirmed'; end if;
  first_code := public.issue_room_code_v1(second_room,guest_id);
  if first_code is null or first_code='000123' or public.resolve_room_code_v1(first_code,repeat('b',64))
    is distinct from jsonb_build_object('roomId',second_room,'lobby',null) then raise exception 'second room'; end if;
  if public.resolve_room_code_v1('000123',network) is distinct from jsonb_build_object('roomId',first_room,'lobby','netflix')
    then raise exception 'leading zero or lobby lost'; end if;
  for i in 2..8 loop
    perform public.resolve_room_code_v1('999999',network);
  end loop;
  if public.resolve_room_code_v1('000123',network) is distinct from '{"limited":true}'::jsonb then raise exception 'rate limit'; end if;
  update room_codes.attempts set expires_at=now()-interval '1 second' where bucket='minute:'||network;
  if public.resolve_room_code_v1('000123',network)->>'roomId' is distinct from first_room then raise exception 'window reset'; end if;
  perform public.finalize_room_usage(first_room,clock_timestamp(),(now() at time zone 'UTC')::date,0);
  if public.resolve_room_code_v1('000123',network) is not null or public.issue_room_code_v1(first_room,owner_id) is not null
    then raise exception 'ended room'; end if;
  update room_codes.attempts set hits=2000 where bucket='global:hour';
  if public.resolve_room_code_v1(first_code,repeat('c',64)) is distinct from '{"limited":true}'::jsonb
    then raise exception 'global rate limit'; end if;
end;
$test$;
select pass('Room codes respect membership, live status, leading zeros, lobby routing and shared limits');
select * from finish();
rollback;
