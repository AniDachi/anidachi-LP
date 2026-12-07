begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(10);
select ok(not (select rolbypassrls or rolsuper or rolcreaterole or rolcreatedb from pg_roles
  where rolname='anidachi_web_pool'), 'no administrative permissions');
select ok(not exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
  where n.nspname in ('public','auth','storage') and c.relkind in ('r','p','v')
  and has_table_privilege('anidachi_web_pool',c.oid,'select,insert,update,delete')), 'no direct table access');
select ok(not exists(select 1 from unnest(array['anon','authenticated','service_role']) as r(name)
  where has_schema_privilege(r.name,'web_pool','usage')), 'private projections are outside API roles');
select ok(not exists(select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname='web_pool' and (has_function_privilege('anon',p.oid,'execute')
  or has_function_privilege('authenticated',p.oid,'execute'))), 'no public function grants');
select ok(has_function_privilege('anidachi_web_pool','public.resolve_watch_history_access_v1(uuid)','execute')
  and has_function_privilege('anidachi_web_pool','public.check_personal_history_operation_v1(uuid,text)','execute')
  and has_function_privilege('anidachi_web_pool','public.read_free20_context_status_v1(uuid,text,text)','execute')
  and has_function_privilege('anidachi_web_pool','public.consume_trial_action_rate_limit_v1(uuid,text)','execute'), 'existing authorities callable');
select is((select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname in ('public','web_pool') and p.prosecdef
  and has_function_privilege('anidachi_web_pool',p.oid,'execute')),12::bigint,'only twelve privileged entry points');
insert into public.users(id,email,display_name) values ('71b74e12-5424-4e40-b764-92f418de12b1','pool-test@example.invalid','Pool Test');
insert into public.profiles(user_id,display_name) values ('71b74e12-5424-4e40-b764-92f418de12b1','Pool Test') on conflict(user_id) do nothing;
insert into public.user_watch_settings(user_id,write_schema_version) values ('71b74e12-5424-4e40-b764-92f418de12b1',3) on conflict(user_id) do nothing;
select is(web_pool.identity_by_id(id),jsonb_build_object('id',id,'email',email,'display_name',display_name,'avatar_url',avatar_url,'plan',plan),'identity projection') from public.users where email='pool-test@example.invalid';
select is(web_pool.profile_by_id(user_id),jsonb_build_object('user_id',user_id,'handle',handle,'display_name',display_name,'avatar_url',avatar_url),'profile projection') from public.profiles where user_id='71b74e12-5424-4e40-b764-92f418de12b1';
select is(web_pool.settings_by_id(user_id),jsonb_build_object('history_generation',history_generation,'write_schema_version',write_schema_version,'youtube_history_enabled',youtube_history_enabled),'settings projection') from public.user_watch_settings where user_id='71b74e12-5424-4e40-b764-92f418de12b1';
select is(web_pool.identity_by_id(gen_random_uuid()),null::jsonb,'missing identity stays null');
select * from finish();
rollback;
