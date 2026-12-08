begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(1);
do $test$
declare
  owner_id uuid := '71b74e12-5424-4e40-b764-92f418de1201';
  guest_id uuid := '71b74e12-5424-4e40-b764-92f418de1202';
  first_code text;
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
  insert into public.rooms(room_id,host_user_id,status,lobby_provider)
    values ('code-test',owner_id,'live','netflix');
  insert into public.active_room_sessions(user_id,room_id,role,participant_session_id)
    values (owner_id,'code-test','host','test-host');
  if public.issue_room_code_v1('code-test',guest_id) is not null then raise exception 'nonmember'; end if;
  first_code := public.issue_room_code_v1('code-test',owner_id);
  if first_code is null or first_code !~ '^[0-9]{6}$' then raise exception 'missing code'; end if;
  insert into public.active_room_sessions(user_id,room_id,role,participant_session_id)
    values (guest_id,'code-test','member','test-guest');
  if public.issue_room_code_v1('code-test',guest_id) is distinct from first_code then raise exception 'different codes'; end if;
  delete from public.active_room_sessions where user_id=guest_id;
  if public.issue_room_code_v1('code-test',guest_id) is not null then raise exception 'former member'; end if;
  update room_codes.aliases set code='000123' where room_id='code-test';
  insert into public.rooms(room_id,host_user_id,status) values ('code-second',guest_id,'lobby');
  insert into public.active_room_sessions(user_id,room_id,role,participant_session_id)
    values (guest_id,'code-second','host','test-second');
  if public.issue_room_code_v1('code-second',guest_id) is not null then raise exception 'unconfirmed room'; end if;
  update public.rooms set status='live' where room_id='code-second';
  first_code := public.issue_room_code_v1('code-second',guest_id);
  if first_code is null or first_code='000123' or public.resolve_room_code_v1(first_code,repeat('b',64))
    is distinct from '{"roomId":"code-second","lobby":null}'::jsonb then raise exception 'second room'; end if;
  if public.resolve_room_code_v1('000123',network) is distinct from '{"roomId":"code-test","lobby":"netflix"}'::jsonb
    then raise exception 'leading zero or lobby lost'; end if;
  for i in 2..8 loop
    perform public.resolve_room_code_v1('999999',network);
  end loop;
  if public.resolve_room_code_v1('000123',network) is distinct from '{"limited":true}'::jsonb then raise exception 'rate limit'; end if;
  update room_codes.attempts set expires_at=now()-interval '1 second' where bucket='minute:'||network;
  if public.resolve_room_code_v1('000123',network)->>'roomId' is distinct from 'code-test' then raise exception 'window reset'; end if;
  update public.rooms set status='ended', ended_at=now() where room_id='code-test';
  if public.resolve_room_code_v1('000123',network) is not null or public.issue_room_code_v1('code-test',owner_id) is not null
    then raise exception 'ended room'; end if;
  update room_codes.attempts set hits=2000 where bucket='global:hour';
  if public.resolve_room_code_v1(first_code,repeat('c',64)) is distinct from '{"limited":true}'::jsonb
    then raise exception 'global rate limit'; end if;
end;
$test$;
select pass('Room codes respect membership, live status, leading zeros, lobby routing and shared limits');
select * from finish();
rollback;
