begin;
set local lock_timeout = '2s';
set local statement_timeout = '15s';
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(1);

insert into public.users(id,email,display_name) values
 ('72b74e12-5424-4e40-b764-92f418de1201','pool-owner@example.invalid','Owner'),
 ('72b74e12-5424-4e40-b764-92f418de1202','pool-viewer@example.invalid','Viewer'),
 ('72b74e12-5424-4e40-b764-92f418de1203','pool-other@example.invalid','Other');
insert into public.account_manual_plan_grants(user_id,plan_code,reason)
values ('72b74e12-5424-4e40-b764-92f418de1201','plus','pool parity test');
select public.resolve_watch_history_access_v1('72b74e12-5424-4e40-b764-92f418de1201');
insert into public.watch_sessions(id,host_user_id,provider,item_key,item_kind,item_title,
 episode_key,episode_title,source_url,schema_version,history_generation,client_session_key)
values ('72b74e12-5424-4e40-b764-92f418de1204','72b74e12-5424-4e40-b764-92f418de1201',
 'crunchyroll','demo','series','Demo','episode','Episode','https://www.crunchyroll.com/watch/demo',3,1,'demo');
insert into public.watch_session_participants(session_id,user_id,role,schema_version,joined_at)
values ('72b74e12-5424-4e40-b764-92f418de1204','72b74e12-5424-4e40-b764-92f418de1201','host',3,now()),
       ('72b74e12-5424-4e40-b764-92f418de1204','72b74e12-5424-4e40-b764-92f418de1202','viewer',3,now());
update public.hosting_commercial_policy set free20_enabled=true, trials_enabled=false,
 activation_at=now()-interval '1 day', free20_abuse_enabled=true
 where not (free20_enabled and free20_abuse_enabled and activation_at < now());

do $test$
declare
 owner_id uuid := '72b74e12-5424-4e40-b764-92f418de1201';
 viewer uuid := '72b74e12-5424-4e40-b764-92f418de1202';
 stranger uuid := '72b74e12-5424-4e40-b764-92f418de1203';
 ids uuid[] := array['72b74e12-5424-4e40-b764-92f418de1204'::uuid];
 page jsonb;
 filters jsonb := '{"mode":"personal","providerVersion":5}';
begin
 if exists (select 1 from pg_proc where pronamespace = 'web_pool'::regnamespace
   and (not has_function_privilege('anidachi_web_pool',oid,'execute')
     or has_function_privilege('anon',oid,'execute')
     or has_function_privilege('authenticated',oid,'execute')
     or has_function_privilege('service_role',oid,'execute')))
 then raise exception 'unexpected private function permissions'; end if;
 if web_pool.context_status(stranger,null,null) is distinct from '{"challenge":"FREE20_CONTEXT_REQUIRED"}'::jsonb
 then raise exception 'missing context did not produce the expected challenge'; end if;
 begin
   perform web_pool.context_status(stranger,'invalid',repeat('a',64));
   raise exception 'invalid context was accepted';
 exception when sqlstate '22023' then
   if sqlerrm <> 'FREE20_CONTEXT_INVALID' then raise; end if;
 end;
 if web_pool.context_status(stranger,repeat('a',64),repeat('b',64))->>'abuseEnabled' is distinct from 'true'
 then raise exception 'valid context failed'; end if;
 page := web_pool.session_page(viewer,ids,0,1);
 if page->>'total' is distinct from '1' or page#>>'{rows,0,id}' is distinct from ids[1]::text
    or (page#>'{rows,0}') ? 'source_url' then raise exception 'wrong session projection'; end if;
 page := web_pool.participant_page(owner_id,ids,1,1);
 if page->>'total' is distinct from '2' or page#>>'{rows,0,user_id}' is distinct from viewer::text
 then raise exception 'participant order or count changed'; end if;
 if web_pool.participant_page(viewer,ids,2,1) is distinct from '{"rows":[],"total":2}'::jsonb
 then raise exception 'empty last page lost exact total'; end if;
 if web_pool.session_page(stranger,ids,0,10) is distinct from '{"rows":[],"total":0}'::jsonb
    or web_pool.participant_page(stranger,ids,0,10) is distinct from '{"rows":[],"total":0}'::jsonb
 then raise exception 'unrelated owner could read sessions'; end if;
 if web_pool.context_status(owner_id,null,null)->>'planCode' is distinct from 'plus'
 then raise exception 'paid owner was challenged'; end if;
 if web_pool.history_page(owner_id,1,20,null,null,null) is distinct from
      public.list_watch_history_v3_bounded_page(owner_id,1,20,null,null)
    or web_pool.history_page(owner_id,1,20,5,null,null) is distinct from
      public.list_watch_history_v3_provider_page_prime_navigation_v1(owner_id,1,20,5,null,null)
    or web_pool.browse_history(owner_id,filters,'titles') is distinct from
      public.browse_watch_history_v3_prime_navigation_v1(owner_id,filters,'titles')
 then raise exception 'history page differs from original'; end if;
 if web_pool.inbox_page(stranger,now(),null,null,51,false) is distinct from
      public.get_account_inbox_page_v2(stranger,now(),null,null,51)
    or web_pool.inbox_page(stranger,now(),null,null,51,true) is distinct from
      public.get_account_inbox_page_v3(stranger,now(),null,null,51)
 then raise exception 'inbox page differs from original'; end if;
end
$test$;
select pass('pool grants, challenge, invalid and valid context, owner isolation, paging and both inbox versions');
select * from finish();
rollback;
