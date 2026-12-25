-- Isolated service-side rehearsal. No new application tables or grant to clients.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(1);
set local plpgsql.check_asserts = on;
set local timezone = 'UTC';
do $test$
declare
  fn text;
  source text := repeat('a',64);
  stable text := repeat('b',64);
  other text := repeat('c',64);
  guest uuid := gen_random_uuid();
  member uuid := gen_random_uuid();
  account uuid := gen_random_uuid();
  deadline timestamptz := now() + interval '19 seconds';
begin
  foreach fn in array array['public.resolve_room_code_v2(text,text,text)',
    'public.submit_uninstall_feedback_v2(uuid,text,uuid,text,text,text)'] loop
    assert has_function_privilege('service_role',fn,'execute');
    assert not has_function_privilege('anon',fn,'execute');
    assert not has_function_privilege('authenticated',fn,'execute');
  end loop;
  insert into room_codes.attempts(bucket,expires_at,hits) values
    ('minute:'||source,deadline,7),('hour:'||source,now()+interval '4 minutes',39);
  perform public.resolve_room_code_v2('023456',stable,source);
  assert (select hits=8 and expires_at=deadline from room_codes.attempts where bucket='minute:'||stable);
  assert (select hits=40 from room_codes.attempts where bucket='hour:'||stable);
  assert public.resolve_room_code_v2('023456',stable,source) = '{"limited":true}'::jsonb;
  assert public.resolve_room_code_v1('023456',stable) = '{"limited":true}'::jsonb;
  assert (select sum(hits)=2 from room_codes.attempts where bucket like 'global:%');
  update room_codes.attempts set expires_at=now() where bucket like 'minute:%';
  assert public.resolve_room_code_v2('023456',stable,source) = '{"limited":true}'::jsonb;
  update room_codes.attempts set expires_at=now() where bucket like 'hour:%';
  perform public.resolve_room_code_v2('023456',other,source);
  assert (select hits=1 from room_codes.attempts where bucket='hour:'||other);

  insert into public.users(id,email,display_name) values(account,'marker-test@example.invalid','Test');
  assert public.submit_uninstall_feedback_v1(member,source,account,'other','Original')='saved';
  assert public.submit_uninstall_feedback_v1(guest,source,null,'other','Original')='saved';
  begin
    perform public.submit_uninstall_feedback_v2(member,stable,null,'other','Original',source);
    raise exception 'owner mismatch accepted';
  exception when raise_exception then assert sqlerrm='FEEDBACK_IDENTITY_MISMATCH'; end;
  begin
    perform public.submit_uninstall_feedback_v2(guest,stable,null,'other','Changed',source);
    raise exception 'note mismatch accepted';
  exception when raise_exception then assert sqlerrm='FEEDBACK_IDENTITY_MISMATCH'; end;
  begin
    perform public.submit_uninstall_feedback_v2(guest,stable,null,'other','Original',null);
    raise exception 'guest accepted without proof';
  exception when raise_exception then assert sqlerrm='FEEDBACK_IDENTITY_MISMATCH'; end;
  assert (select actor_hash=source and note='Original' from public.uninstall_feedback where submission_id=guest);
  assert public.submit_uninstall_feedback_v2(guest,stable,null,'other','Original',source)='already_saved';
  assert public.submit_uninstall_feedback_v2(member,stable,account,'other','Original',source)='already_saved';
  assert public.submit_uninstall_feedback_v2(guest,stable,null,'other','Original',null)='already_saved';
  assert (select count(*)=2 from public.uninstall_feedback where actor_hash=stable);
  for i in 1..3 loop
    assert public.submit_uninstall_feedback_v2(gen_random_uuid(),stable,null,'other','',source)='saved';
  end loop;
  assert public.submit_uninstall_feedback_v2(gen_random_uuid(),stable,null,'other','',null)='rate_limited';
  assert (select count(*)=5 from public.uninstall_feedback where actor_hash=stable);
  assert public.submit_uninstall_feedback_v2(member,stable,account,'other','Original',null)='already_saved';
end;
$test$;
select pass('Limit import preserves quotas, privileges, identity and feedback idempotence');
select * from finish();
rollback;
