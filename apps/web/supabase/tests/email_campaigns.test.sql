create extension if not exists pgtap with schema extensions;
begin;
set role postgres;
set search_path = public, extensions;
select no_plan();

select ok(not has_table_privilege('anon', 'public.email_preferences', 'select')
  and not has_table_privilege('authenticated', 'public.email_sends', 'select')
  and not has_table_privilege('service_role', 'public.email_sends', 'insert')
  and not has_function_privilege('anon', 'public.claim_campaign_emails_v1(integer,boolean,text[])', 'execute')
  and not has_function_privilege('authenticated', 'public.unsubscribe_email_v1(uuid)', 'execute')
  and not has_function_privilege('service_role', 'public.start_email_campaign_v1(text)', 'execute')
  and has_function_privilege('service_role', 'public.claim_campaign_emails_v1(integer,boolean,text[])', 'execute'),
  'only the backend can claim and only the operator can start a campaign');

create function pg_temp.person(n integer, age interval, opted boolean) returns uuid language plpgsql as $$
declare i uuid := ('71000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid;
begin
  insert into public.users(id, email, display_name, created_at) values (i, 'mail' || n || '@example.test', 'Person ' || n, now() - age);
  insert into public.account_verified_emails(user_id, email) values (i, 'mail' || n || '@example.test');
  if opted then perform public.set_email_preference_v1(i, true, 'sign_in', 'tips-2'); end if;
  return i;
end $$;
create function pg_temp.connect(p uuid, age interval) returns void language sql as $$
  insert into public.refresh_token_families(user_id, channel, current_token_hash, created_at, last_used_at, absolute_expires_at)
  values (p, 'extension', md5(p::text) || md5(p::text || 'x'), now() - age, now() - age, now() - age + interval '365 days')
$$;
create function pg_temp.room(p uuid, r text, age interval, friend uuid default null) returns void language plpgsql as $$
begin
  insert into public.rooms(room_id, host_user_id, status, created_at) values (r, p, 'ended', now() - age);
  if friend is not null then insert into public.room_companion_pairs values (r, least(p, friend), greatest(p, friend)); end if;
end $$;
create function pg_temp.sub(p uuid, s text, age interval, st text, cancelled boolean default false) returns void language sql as $$
  insert into public.subscriptions(user_id, stripe_customer_id, stripe_subscription_id, stripe_price_id, plan_code, status,
    current_period_end, cancel_at_period_end, created_at)
  values (p, 'cus_' || s, s, 'price_test', 'plus', st, date_trunc('day', now()) + interval '20 days', cancelled, now() - age)
$$;
create temp table mail as select * from public.claim_campaign_emails_v1(20, true, null) with no data;
create function pg_temp.run(extra boolean default true, only_emails text[] default null) returns text language plpgsql as $$
declare got text;
begin
  delete from mail;
  insert into mail select * from public.claim_campaign_emails_v1(20, extra, only_emails);
  select string_agg(split_part(email, '@', 1) || ':' || email_key, ' ' order by email, email_key) into got from mail;
  perform public.finish_campaign_email_v1(id, lease_token, 'sent', null) from mail;
  return coalesce(got, '');
end $$;

-- One person per situation.
select pg_temp.person(11, '2 hours', true);                                          -- no extension, 1 h
select pg_temp.person(12, '4 days', true);                                           -- no extension, 3 days
select pg_temp.person(13, '3 days', true); select pg_temp.connect('71000000-0000-4000-8000-000000000013', '30 hours');
select pg_temp.person(14, '3 days', true); select pg_temp.connect('71000000-0000-4000-8000-000000000014', '3 days');
select pg_temp.room('71000000-0000-4000-8000-000000000014', 'alone', '26 hours');
select pg_temp.person(15, '9 days', true); select pg_temp.person(16, '9 days', false);
select pg_temp.connect('71000000-0000-4000-8000-000000000015', '8 days');
select pg_temp.room('71000000-0000-4000-8000-000000000015', 'pair', '4 days', '71000000-0000-4000-8000-000000000016');
select pg_temp.person(17, '2 hours', false);                                         -- never saw the sign-in box
select pg_temp.person(18, '30 minutes', true);                                       -- too soon
select pg_temp.person(19, '40 days', true);                                          -- too old
select pg_temp.person(20, '40 days', false); select pg_temp.sub('71000000-0000-4000-8000-000000000020', 'sub_old', '10 days', 'active');
select pg_temp.person(21, '40 days', false); select pg_temp.sub('71000000-0000-4000-8000-000000000021', 'sub_gone', '30 days', 'active', true);

select is(pg_temp.run(), '', 'nothing is sent while the campaigns are off');
select is(public.start_email_campaign_v1('subscriber'), 2, 'existing subscribers are skipped at the start');
select is(public.start_email_campaign_v1('failed_payment'), 0, 'no overdue payments yet');
select public.start_email_campaign_v1(c) from unnest(array['first_party', 'second_party', 'unfinished_checkout']) c;
select throws_ok($$select public.start_email_campaign_v1('nope')$$, 'EMAIL_CAMPAIGN_UNKNOWN');

select is(pg_temp.run(false), '', 'tips wait until they are switched on');
select is(pg_temp.run(true, '{}'), '', 'an empty test list sends nothing');
select is(pg_temp.run(true, '{mail12@example.test}'), 'mail12:install_help', 'a test site reaches approved inboxes only');
select is(pg_temp.run(), 'mail11:install mail13:first_room mail14:hosted_alone mail15:second_party',
  'each person gets the email for their own step, and only with permission');
select is(pg_temp.run(), '', 'nobody gets the same email twice');

-- Progress cancels a waiting email, and the gap between campaign emails holds.
select pg_temp.connect('71000000-0000-4000-8000-000000000011', '25 hours');
select is(pg_temp.run(), '', 'a second campaign email waits 48 hours');
update public.email_sends set attempted_at = now() - interval '3 days';
select is(pg_temp.run(), 'mail11:first_room', 'the next step follows after the gap');
update public.users set created_at = now() - interval '6 days' where email = 'mail13@example.test';
insert into public.email_sends(user_id, campaign, email_key, needs_opt_in, status, attempted_at)
select '71000000-0000-4000-8000-000000000013', 'first_party', k, true, 'sent', now() - interval '3 days' from unnest(array['x1', 'x2']) k;
select pg_temp.room('71000000-0000-4000-8000-000000000013', 'alone2', '25 hours');
select is(pg_temp.run(), '', 'no more than three campaign emails in the first week');
update public.users set created_at = now() - interval '8 days' where email = 'mail13@example.test';
select ok(public.unsubscribe_email_v1((select unsubscribe_token from public.email_preferences where user_id = '71000000-0000-4000-8000-000000000013')),
  'the unsubscribe link works without a login');
select is(pg_temp.run(), '', 'no campaign email after unsubscribing');
select ok(not public.set_email_preference_v1('71000000-0000-4000-8000-000000000013', true, 'sign_in', 'tips-2'),
  'signing in again with an empty box keeps them unsubscribed');
select is((select source from public.email_preferences where user_id = '71000000-0000-4000-8000-000000000013'), 'unsubscribe_link', 'and keeps the record of it');
select ok(public.set_email_preference_v1('71000000-0000-4000-8000-000000000013', true, 'account', 'tips-2'), 'the profile can turn tips back on');
select ok(not public.set_email_preference_v1('71000000-0000-4000-8000-000000000013', false, 'sign_in', 'tips-2'), 'a ticked box turns tips off');
select ok(not public.unsubscribe_email_v1(gen_random_uuid()), 'an unknown link changes nothing');

-- Billing emails need no permission and repeat only for a new event.
select pg_temp.person(30, '60 days', false); select pg_temp.sub('71000000-0000-4000-8000-000000000030', 'sub_new', '1 minute', 'active');
select is(pg_temp.run(false), 'mail30:plan_welcome', 'a new subscriber is welcomed');
update public.subscriptions set status = 'past_due' where stripe_subscription_id = 'sub_new';
select is(pg_temp.run(false), 'mail30:payment_failed', 'a failed payment is reported at once');
select is(pg_temp.run(false), '', 'the reminder waits');
update public.email_sends set finished_at = now() - interval '5 days' where email_key = 'payment_failed';
update public.subscriptions set cancel_at_period_end = true where stripe_subscription_id = 'sub_new';
select is(pg_temp.run(false), '', 'someone who is already leaving is not asked to pay');
update public.subscriptions set cancel_at_period_end = false where stripe_subscription_id = 'sub_new';
select is(pg_temp.run(false), 'mail30:payment_reminder', 'one reminder after four days');
update public.subscriptions set status = 'active' where stripe_subscription_id = 'sub_new';
select is(pg_temp.run(false), '', 'paying again does not repeat the welcome');
update public.subscriptions set cancel_at_period_end = true where stripe_subscription_id = 'sub_new';
select is(pg_temp.run(false), 'mail30:plan_cancelled', 'a cancellation is confirmed once');
select is(pg_temp.run(false), '', 'and not again');

-- Late, trial and manual plans.
select pg_temp.person(36, '90 days', false); select pg_temp.sub('71000000-0000-4000-8000-000000000036', 'sub_back', '60 days', 'active');
select pg_temp.person(37, '60 days', false); select pg_temp.sub('71000000-0000-4000-8000-000000000037', 'sub_trial', '1 day', 'trialing', true);
select is(pg_temp.run(false), '', 'no late thank you for an old subscriber, and a trial is not a cancellation');

-- A tip explains the free limits and keeps its distance from billing emails.
select pg_temp.person(n, '3 days', true) from generate_series(42, 44) n;
select pg_temp.connect(('71000000-0000-4000-8000-0000000000' || n)::uuid, '30 hours') from generate_series(42, 43) n;
select pg_temp.sub('71000000-0000-4000-8000-000000000042', 'sub_first', '1 hour', 'active');
insert into public.account_manual_plan_grants(user_id, plan_code, reason) values ('71000000-0000-4000-8000-000000000043', 'pro', 'test');
select is(pg_temp.run(), 'mail42:plan_welcome mail44:install_help', 'people with a plan are not told the free limits');
select pg_temp.person(45, '2 hours', true); select pg_temp.sub('71000000-0000-4000-8000-000000000045', 'sub_fresh', '1 hour', 'active');
select is(pg_temp.run(), 'mail45:plan_welcome', 'the plan email comes first');
select is(pg_temp.run(), '', 'and a tip does not land right behind it');

-- The five day check-in stops once they have watched with a friend.
select pg_temp.person(31, '60 days', true); select pg_temp.sub('71000000-0000-4000-8000-000000000031', 'sub_quiet', '6 days', 'active');
select pg_temp.person(32, '60 days', true); select pg_temp.sub('71000000-0000-4000-8000-000000000032', 'sub_busy', '6 days', 'active');
select pg_temp.room('71000000-0000-4000-8000-000000000032', 'busy', '1 day', '71000000-0000-4000-8000-000000000031');
delete from public.room_companion_pairs where room_id = 'busy';
insert into public.email_sends(user_id, campaign, email_key, event_key, needs_opt_in, status)
values ('71000000-0000-4000-8000-000000000031', 'subscriber', 'plan_welcome', 'sub_quiet', false, 'sent'),
  ('71000000-0000-4000-8000-000000000032', 'subscriber', 'plan_welcome', 'sub_busy', false, 'sent');
insert into public.room_companion_pairs values ('busy', '71000000-0000-4000-8000-000000000016', '71000000-0000-4000-8000-000000000032');
select is(pg_temp.run(), 'mail31:plan_checkin', 'only the subscriber without a watch party is asked');

-- Unfinished checkout.
select pg_temp.person(33, '60 days', true);
insert into public.subscription_checkout_reservations(user_id, request_id, plan_code, price_id, origin, policy_revision, trial_offered, created_at, stripe_session_id, state)
values ('71000000-0000-4000-8000-000000000033', gen_random_uuid(), 'pro', 'price_test', 'https://www.anidachi.app', 1, false, now() - interval '30 hours', 'cs_test', 'open');
select public.set_email_language_v1('71000000-0000-4000-8000-000000000033', 'de');
select is(pg_temp.run(), 'mail33:checkout_unfinished', 'an unfinished checkout gets one email');
select is((select language from mail where email = 'mail33@example.test'), 'de', 'with the language of the page they signed in on');

update public.email_sends set status = 'retry', next_attempt_at = now(), attempted_at = null, finished_at = null where email_key = 'checkout_unfinished';
select pg_temp.sub('71000000-0000-4000-8000-000000000033', 'sub_pix', '29 hours', 'incomplete');
select is(pg_temp.run(), '', 'a payment that is still clearing is not an unfinished checkout');
update public.subscriptions set status = 'canceled' where stripe_subscription_id = 'sub_pix';
select is(pg_temp.run(), '', 'nor is one that was paid and then cancelled');

-- Language.
select pg_temp.person(34, '2 hours', true); select pg_temp.person(35, '2 hours', true);
select public.set_email_language_v1('71000000-0000-4000-8000-000000000034', 'de');
select public.set_email_language_v1('71000000-0000-4000-8000-000000000034', 'es');
update public.users set site_locale = 'pt-BR' where email = 'mail34@example.test';
select is(pg_temp.run(true, '{mail34@example.test,mail35@example.test}'), 'mail34:install mail35:install', 'both are due');
select is((select string_agg(language, ' ' order by email) from mail), 'pt-BR en', 'a menu choice wins and English is the fallback');
select is((select language from public.email_languages where user_id = '71000000-0000-4000-8000-000000000034'), 'es', 'the last sign-in is kept');
select ok(not has_table_privilege('service_role', 'public.email_languages', 'insert')
  and not has_function_privilege('anon', 'public.set_email_language_v1(uuid,text)', 'execute'), 'only the backend function can save a language');

-- Failures.
select pg_temp.person(40, '2 hours', true);
insert into mail select * from public.claim_campaign_emails_v1(20, true, '{mail40@example.test}');
select is((select public.finish_campaign_email_v1(id, gen_random_uuid(), 'sent', null) from mail where email = 'mail40@example.test'), 'stale', 'a wrong lease changes nothing');
select is((select public.finish_campaign_email_v1(id, lease_token, 'release', 'ECONNECTION') from mail where email = 'mail40@example.test'), 'retry', 'an outage keeps the email');
select is((select attempts from public.email_sends where user_id = '71000000-0000-4000-8000-000000000040'), 0, 'and costs no attempt');
create function pg_temp.fail_once() returns text language plpgsql as $$
declare got text;
begin
  update public.email_sends set next_attempt_at = now() where user_id = '71000000-0000-4000-8000-000000000040';
  delete from mail; insert into mail select * from public.claim_campaign_emails_v1(20, true, '{mail40@example.test}');
  select public.finish_campaign_email_v1(id, lease_token, 'retry', 'S451') into got from mail; return got;
end $$;
select is(pg_temp.fail_once() || pg_temp.fail_once() || pg_temp.fail_once(), 'retryretryfailed', 'three attempts at most');
select pg_temp.person(41, '2 hours', true);
delete from mail; insert into mail select * from public.claim_campaign_emails_v1(20, true, '{mail41@example.test}');
update public.email_sends set leased_until = now() - interval '1 second' where status = 'sending';
select is(pg_temp.run(), '', 'an interrupted send is never repeated');
select is((select status from public.email_sends where user_id = '71000000-0000-4000-8000-000000000041'), 'unknown', 'it is recorded as unknown');

-- Daily limit.
select pg_temp.person(n, '2 hours', true) from generate_series(50, 54) n;
update public.email_campaigns set daily_limit = 2 + (select count(*) from public.email_sends where campaign = 'first_party'
  and status in ('sent', 'unknown') and attempted_at > now() - interval '24 hours') where campaign = 'first_party';
select is(pg_temp.run(), 'mail50:install mail51:install', 'the daily limit holds');
select is(pg_temp.run(), '', 'across runs');

-- The four later campaigns start off, and each is started on its own.
select is((select count(*)::int from public.email_campaigns where not enabled
  and campaign in ('plan_ended', 'quiet_subscriber', 'guest_host', 'store_review')), 4, 'the later campaigns are off');
-- The people above stop counting, so these rules start clean.
delete from public.email_sends; delete from public.subscriptions;
update public.email_preferences set opted_in = false;
update public.email_campaigns set enabled = campaign in ('second_party', 'subscriber');
create function pg_temp.id(n integer) returns uuid language sql as $$ select ('71000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid $$;

-- 60 hosts for 61 (new guest), 62 (guest with a plan) and 63 (guest who also hosts).
select pg_temp.person(60, '40 days', false);
select pg_temp.person(n, '30 days', true) from generate_series(61, 64) n;
select pg_temp.room(pg_temp.id(60), 'g' || n, '4 days', pg_temp.id(n)) from generate_series(61, 63) n;
select pg_temp.room(pg_temp.id(63), 'own', '20 days');
insert into public.account_manual_plan_grants(user_id, plan_code, reason) values (pg_temp.id(62), 'pro', 'test');
select pg_temp.room(pg_temp.id(60), 'g64', '2 days', pg_temp.id(64)); -- too soon
select is(pg_temp.run(true, '{mail62@example.test}'), 'mail62:second_party', 'while it is off, guests get the usual email');
select is(public.start_email_campaign_v1('guest_host'), 0, 'a tip has nothing to skip');
select is(pg_temp.run(), 'mail61:host_your_own mail63:second_party', 'only a free guest who never hosted is asked to host');
update public.email_sends set attempted_at = now() - interval '3 days';
select is(pg_temp.run(), '', 'and does not get the usual email as well');
update public.rooms set created_at = now() - interval '4 days' where room_id = 'g64';
insert into public.email_sends(user_id, campaign, email_key, needs_opt_in, status, attempted_at)
values (pg_temp.id(64), 'second_party', 'second_party', true, 'sent', now() - interval '3 days');
select is(pg_temp.run(), '', 'nor the other way round');

-- Ended plans.
select pg_temp.person(n, '90 days', false) from generate_series(70, 76) n;
select pg_temp.sub(pg_temp.id(n), 'end' || n, '40 days', 'canceled', true) from generate_series(70, 76) n;
update public.subscriptions set current_period_end = now() - interval '1 hour', updated_at = now() where stripe_subscription_id like 'end%';
select is(public.start_email_campaign_v1('plan_ended'), 7, 'plans that already ended are skipped at the start');
select is(pg_temp.run(false), '', 'and never emailed');
delete from public.email_sends where email_key = 'plan_ended';
update public.subscriptions set current_period_end = now() - interval '30 days' where stripe_subscription_id = 'end71'; -- old, synced again
update public.subscriptions set current_period_end = now() + interval '20 days' where stripe_subscription_id = 'end72'; -- stopped early
select pg_temp.sub(pg_temp.id(73), 'again', '30 days', 'active');
select pg_temp.sub(pg_temp.id(74), 'owing', '30 days', 'past_due');
insert into public.account_manual_plan_grants(user_id, plan_code, reason) values (pg_temp.id(75), 'plus', 'test');
update public.subscriptions set status = 'active', current_period_end = now() + interval '1 hour' where stripe_subscription_id = 'end76';
update public.email_campaigns set enabled = false where campaign = 'subscriber';
select is(pg_temp.run(false), 'mail70:plan_ended mail72:plan_ended', 'only someone with no plan left hears that it ended');
select is((select plan_code from mail where email = 'mail70@example.test'), 'plus', 'with the name of the plan');
select is(pg_temp.run(false), '', 'once');
update public.subscriptions set status = 'canceled', current_period_end = now() - interval '1 minute' where stripe_subscription_id = 'end76';
select is(pg_temp.run(false), 'mail76:plan_ended', 'it goes out when access stops, not at the cancellation');

-- Quiet subscribers.
select public.start_email_campaign_v1('quiet_subscriber');
select pg_temp.person(n, '90 days', n <> 85) from generate_series(80, 86) n;
select pg_temp.sub(pg_temp.id(n), 'q' || n, case when n = 82 then interval '10 days' else interval '50 days' end, 'active', n = 83) from generate_series(80, 86) n;
select pg_temp.room(pg_temp.id(60), 'q80', '20 days', pg_temp.id(80));
select pg_temp.room(pg_temp.id(60), 'q81', '13 days', pg_temp.id(81));
insert into public.email_sends(user_id, campaign, email_key, event_key, needs_opt_in, status, attempted_at)
values (pg_temp.id(84), 'subscriber', 'plan_checkin', 'q84', true, 'sent', now() - interval '10 days');
select is(pg_temp.run(false), '', 'a quiet subscriber can refuse the email');
select is(pg_temp.run(), 'mail80:quiet_subscriber mail86:quiet_subscriber',
  'not after a recent party, in the first two weeks, once cancelled, right after the check-in or without permission');
update public.email_sends set attempted_at = now() - interval '30 days';
select is(pg_temp.run(), 'mail84:quiet_subscriber', 'once per subscription, and later for the one who had the check-in');

-- Store reviews.
select public.start_email_campaign_v1('store_review');
select pg_temp.person(n, '60 days', true) from generate_series(90, 93) n;
select pg_temp.room(pg_temp.id(60), 'r' || n || '-' || d, make_interval(days => d), pg_temp.id(n)) from generate_series(90, 93) n, generate_series(1, 2) d;
select pg_temp.room(pg_temp.id(60), 'r90-3', '3 days', pg_temp.id(90));
select pg_temp.room(pg_temp.id(60), 'r91-3', '1 day', pg_temp.id(91)); -- three rooms, two days
select pg_temp.room(pg_temp.id(60), 'r92-3', '3 days', pg_temp.id(92));
select pg_temp.room(pg_temp.id(60), 'r92-4', '1 minute', pg_temp.id(92)); -- watching right now
select pg_temp.room(pg_temp.id(60), 'r93-' || d, make_interval(days => d), pg_temp.id(93)) from generate_series(3, 4) d;
update public.rooms set created_at = created_at - interval '20 days' where room_id like 'r93-%'; -- long ago
insert into public.email_sends(user_id, campaign, email_key, needs_opt_in, status, attempted_at)
select u.id, 'guest_host', 'host_your_own', true, 'sent', now() - interval '9 days' from public.users u where u.id in (select pg_temp.id(n) from generate_series(90, 93) n);
select is(pg_temp.run(), 'mail90:store_review', 'a review is asked for after a third day, not during a party');
update public.email_sends set attempted_at = now() - interval '30 days';
select is(pg_temp.run(true, '{mail90@example.test}'), '', 'and only once');

select * from finish();
rollback;
