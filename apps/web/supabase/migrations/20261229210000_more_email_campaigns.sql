-- Four more product emails: guests who never hosted, ended plans, quiet
-- subscribers and Chrome Web Store reviews. Each has its own campaign, switched
-- off, so nothing changes until an operator starts it. The rules of the other
-- emails stay the same, except that second_party skips people who already got
-- host_your_own. Privileges of the replaced function are kept.
-- Rollback: switch the four campaigns off, then put back the function from
-- 20261227120000. The rows in email_sends can stay.
begin;
set local lock_timeout='5s';
set local statement_timeout='30s';

insert into public.email_campaigns(campaign, daily_limit) values
  ('plan_ended', 200), ('quiet_subscriber', 30), ('guest_host', 30), ('store_review', 30);

-- Plans that ended before today never get the email, even if Stripe syncs them again.
insert into public.email_sends(user_id, campaign, email_key, event_key, needs_opt_in, status, finished_at)
select s.user_id, 'plan_ended', 'plan_ended', s.stripe_subscription_id, false, 'skipped', now()
from public.subscriptions s where s.status = 'canceled'
on conflict (user_id, email_key, event_key) do nothing;

-- Everyone whose situation matches an email right now, ignoring history and limits.
-- Upper time bounds stop old accounts from getting a burst after a pause.
create or replace function public.campaign_email_candidates_v1()
returns table (user_id uuid, campaign text, email_key text, event_key text,
  priority integer, needs_opt_in boolean, plan_code text, ends_at timestamptz)
language sql stable security definer set search_path='' as $$
  with paid as (
    select s.*, s.stripe_subscription_id || ':' ||
      coalesce(extract(epoch from s.current_period_end)::bigint::text, '0') as period_key
    from public.subscriptions s where s.plan_code in ('plus', 'pro')
  ), members as (
    select p.user_id from paid p where p.status in ('active', 'trialing')
    union select g.user_id from public.account_manual_plan_grants g where g.valid_until is null or g.valid_until > now()
  ), overdue as (
    select p.* from paid p where p.status in ('past_due', 'unpaid')
      and not p.cancel_at_period_end -- already leaving, so never asked to pay
      and not exists (select 1 from members m where m.user_id = p.user_id)
  ), newcomers as (
    select u.id, u.created_at from public.users u
    where u.created_at between now() - interval '7 days' and now() - interval '1 hour'
      and not exists (select 1 from public.refresh_token_families f where f.user_id = u.id and f.channel = 'extension')
      and not exists (select 1 from public.rooms r where r.host_user_id = u.id)
      and not exists (select 1 from public.room_companion_pairs c where u.id in (c.first_user_id, c.second_user_id))
  ), watched as (
    select e.user_id, r.created_at from public.room_companion_pairs c
    join public.rooms r on r.room_id = c.room_id
    cross join lateral (values (c.first_user_id), (c.second_user_id)) as e(user_id)
  )
  select o.user_id, 'failed_payment', 'payment_failed', o.period_key, 1, false, o.plan_code, o.current_period_end
  from overdue o
  union all
  select o.user_id, 'failed_payment', 'payment_reminder', o.period_key, 2, false, o.plan_code, o.current_period_end
  from overdue o join public.email_sends e on e.user_id = o.user_id
    and e.email_key = 'payment_failed' and e.event_key = o.period_key and e.status = 'sent'
    and e.finished_at between now() - interval '14 days' and now() - interval '4 days'
  union all
  select p.user_id, 'subscriber', 'plan_cancelled', p.period_key, 3, false, p.plan_code, p.current_period_end
  from paid p where p.cancel_at_period_end and p.status = 'active' and p.current_period_end > now() -- trials always carry an end date
  union all
  -- The end is the period end, or the moment itself when a plan is stopped early.
  -- A later sync of an old plan moves updated_at but not the period end.
  select p.user_id, 'plan_ended', 'plan_ended', p.stripe_subscription_id, 4, false, p.plan_code, p.current_period_end
  from paid p where p.status = 'canceled' and least(p.current_period_end, p.updated_at) > now() - interval '3 days'
    and not exists (select 1 from members m where m.user_id = p.user_id)
    and not exists (select 1 from paid o where o.user_id = p.user_id and o.status in ('past_due', 'unpaid'))
  union all
  select p.user_id, 'subscriber', 'plan_welcome', p.stripe_subscription_id, 5, false, p.plan_code, p.current_period_end
  from paid p where p.status = 'active' and not p.cancel_at_period_end
    and p.created_at > now() - interval '14 days'
  union all
  select p.user_id, 'subscriber', 'plan_checkin', p.stripe_subscription_id, 6, true, p.plan_code, p.current_period_end
  from paid p where p.status = 'active' and not p.cancel_at_period_end
    and p.created_at between now() - interval '14 days' and now() - interval '5 days'
    and not exists (select 1 from watched w where w.user_id = p.user_id and w.created_at >= p.created_at)
  union all
  -- Includes subscribers who never watched with anyone. Not right after the check-in, which asks the same.
  select p.user_id, 'quiet_subscriber', 'quiet_subscriber', p.stripe_subscription_id, 7, true, p.plan_code, p.current_period_end
  from paid p where p.status = 'active' and not p.cancel_at_period_end
    and p.created_at < now() - interval '14 days'
    and not exists (select 1 from watched w where w.user_id = p.user_id and w.created_at > now() - interval '14 days')
    and not exists (select 1 from public.email_sends e where e.user_id = p.user_id
      and e.email_key = 'plan_checkin' and e.attempted_at > now() - interval '14 days')
  union all
  select c.user_id, 'unfinished_checkout', 'checkout_unfinished', '', 8, true, c.plan_code, null
  from public.subscription_checkout_reservations c
  where c.stripe_session_id is not null
    and c.created_at between now() - interval '72 hours' and now() - interval '24 hours'
    -- The reservation can stay open after payment, so any subscription since then counts.
    and c.state <> 'complete'
    and not exists (select 1 from members m where m.user_id = c.user_id)
    and not exists (select 1 from public.subscriptions s where s.user_id = c.user_id
      and (s.status in ('past_due', 'unpaid') or s.created_at >= c.created_at))
  union all
  select w.user_id, 'guest_host', 'host_your_own', '', 9, true, null, null
  from watched w
  where not exists (select 1 from public.rooms r where r.host_user_id = w.user_id)
    and not exists (select 1 from members m where m.user_id = w.user_id) -- it explains the free limits
    and not exists (select 1 from public.email_sends e where e.user_id = w.user_id and e.email_key = 'second_party')
  group by w.user_id
  having min(w.created_at) between now() - interval '6 days' and now() - interval '3 days'
  union all
  -- A guest gets one of these two, never both.
  select w.user_id, 'second_party', 'second_party', '', 10, true, null, null
  from watched w
  where not exists (select 1 from public.email_sends e where e.user_id = w.user_id and e.email_key = 'host_your_own')
  group by w.user_id
  having count(distinct (w.created_at at time zone 'UTC')::date) = 1
    and max(w.created_at) between now() - interval '6 days' and now() - interval '3 days'
  union all
  select r.host_user_id, 'first_party', 'hosted_alone', '', 11, true, null, null
  from public.rooms r
  where not exists (select 1 from public.room_companion_pairs c where r.host_user_id in (c.first_user_id, c.second_user_id))
  group by r.host_user_id
  having max(r.created_at) between now() - interval '7 days' and now() - interval '24 hours'
  union all
  select f.user_id, 'first_party', 'first_room', '', 12, true, null, null
  from public.refresh_token_families f
  where f.channel = 'extension'
    and not exists (select 1 from members m where m.user_id = f.user_id) -- it explains the free limits
    and not exists (select 1 from public.rooms r where r.host_user_id = f.user_id)
    and not exists (select 1 from public.room_companion_pairs c where f.user_id in (c.first_user_id, c.second_user_id))
  group by f.user_id
  having min(f.created_at) between now() - interval '7 days' and now() - interval '24 hours'
  union all
  select n.id, 'first_party', 'install_help', '', 13, true, null, null
  from newcomers n where n.created_at <= now() - interval '3 days'
  union all
  select n.id, 'first_party', 'install', '', 14, true, null, null
  from newcomers n where n.created_at >= now() - interval '48 hours'
  union all
  -- Everyone who reaches a third day is asked, whatever they think of us. No reward.
  select w.user_id, 'store_review', 'store_review', '', 15, true, null, null
  from watched w group by w.user_id
  having count(distinct (w.created_at at time zone 'UTC')::date) >= 3
    and max(w.created_at) between now() - interval '14 days' and now() - interval '12 hours'
$$;

notify pgrst, 'reload schema';
commit;
