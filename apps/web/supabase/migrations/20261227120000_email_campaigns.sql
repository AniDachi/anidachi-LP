-- Product emails sent by Web through SMTP. There is no queue: every claim works
-- out from live data who should get which email, so a person who has already
-- moved on is never written to. email_sends is the ledger that stops repeats.
-- All campaigns start switched off. Private: service role and operator only.
-- Rollback: switch the campaigns off, then drop the functions and four tables.
begin;
set local lock_timeout='5s';
set local statement_timeout='30s';

-- A row exists only after a person saw the sign-in box or used their profile.
-- No row means no tips. Source sign_in with opted_in: shown the box, left it empty.
create table public.email_preferences (
  user_id uuid primary key references public.users(id) on delete cascade,
  opted_in boolean not null,
  source text not null check (source in ('sign_in', 'account', 'unsubscribe_link')),
  -- Version of the text next to the box, kept with the date as proof of what they saw.
  wording text check (wording ~ '^[a-z0-9_-]{1,40}$'),
  opted_in_at timestamptz,
  opted_out_at timestamptz,
  unsubscribe_token uuid not null unique default gen_random_uuid(),
  check (not opted_in or (opted_in_at is not null and wording is not null))
);

-- Language of the page at the last sign-in, for choosing the email language only.
-- Kept apart from users.site_locale, which also sets the site and extension language.
create table public.email_languages (
  user_id uuid primary key references public.users(id) on delete cascade,
  language text not null check (language in ('en', 'de', 'pt-BR', 'es', 'fr', 'ko', 'it')),
  updated_at timestamptz not null default now()
);

create table public.email_campaigns (
  campaign text primary key check (campaign ~ '^[a-z_]{1,40}$'),
  enabled boolean not null default false,
  daily_limit integer not null default 30 check (daily_limit between 0 and 1000),
  started_at timestamptz
);
insert into public.email_campaigns(campaign, daily_limit) values
  ('failed_payment', 200), ('subscriber', 200),
  ('first_party', 30), ('second_party', 30), ('unfinished_checkout', 30);

create table public.email_sends (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  campaign text not null references public.email_campaigns(campaign),
  email_key text not null check (email_key ~ '^[a-z0-9_]{1,40}$'),
  -- Empty for emails a person gets once ever; the billing event otherwise.
  event_key text not null default '' check (pg_catalog.char_length(event_key) <= 300),
  needs_opt_in boolean not null,
  -- unknown: the mail server may have accepted it, so it is never sent again.
  status text not null check (status in ('sending', 'sent', 'retry', 'failed', 'unknown', 'skipped')),
  attempts integer not null default 0,
  lease_token uuid,
  leased_until timestamptz,
  next_attempt_at timestamptz,
  attempted_at timestamptz,
  finished_at timestamptz,
  error_code text check (error_code ~ '^[A-Za-z0-9_]{1,40}$'),
  unique (user_id, email_key, event_key),
  check ((status = 'sending') = (lease_token is not null and leased_until is not null))
);
create index email_sends_recent on public.email_sends(campaign, attempted_at);

alter table public.email_preferences enable row level security;
alter table public.email_languages enable row level security;
alter table public.email_campaigns enable row level security;
alter table public.email_sends enable row level security;
revoke all on public.email_preferences, public.email_languages, public.email_campaigns, public.email_sends
  from public, anon, authenticated, service_role;
grant select on public.email_preferences, public.email_languages, public.email_campaigns, public.email_sends to service_role;

-- Everyone whose situation matches an email right now, ignoring history and limits.
-- Upper time bounds stop old accounts from getting a burst after a pause.
create function public.campaign_email_candidates_v1()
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
  select p.user_id, 'subscriber', 'plan_welcome', p.stripe_subscription_id, 4, false, p.plan_code, p.current_period_end
  from paid p where p.status = 'active' and not p.cancel_at_period_end
    and p.created_at > now() - interval '14 days'
  union all
  select p.user_id, 'subscriber', 'plan_checkin', p.stripe_subscription_id, 5, true, p.plan_code, p.current_period_end
  from paid p where p.status = 'active' and not p.cancel_at_period_end
    and p.created_at between now() - interval '14 days' and now() - interval '5 days'
    and not exists (select 1 from watched w where w.user_id = p.user_id and w.created_at >= p.created_at)
  union all
  select c.user_id, 'unfinished_checkout', 'checkout_unfinished', '', 6, true, c.plan_code, null
  from public.subscription_checkout_reservations c
  where c.stripe_session_id is not null
    and c.created_at between now() - interval '72 hours' and now() - interval '24 hours'
    -- The reservation can stay open after payment, so any subscription since then counts.
    and c.state <> 'complete'
    and not exists (select 1 from members m where m.user_id = c.user_id)
    and not exists (select 1 from public.subscriptions s where s.user_id = c.user_id
      and (s.status in ('past_due', 'unpaid') or s.created_at >= c.created_at))
  union all
  select w.user_id, 'second_party', 'second_party', '', 7, true, null, null
  from watched w group by w.user_id
  having count(distinct (w.created_at at time zone 'UTC')::date) = 1
    and max(w.created_at) between now() - interval '6 days' and now() - interval '3 days'
  union all
  select r.host_user_id, 'first_party', 'hosted_alone', '', 8, true, null, null
  from public.rooms r
  where not exists (select 1 from public.room_companion_pairs c where r.host_user_id in (c.first_user_id, c.second_user_id))
  group by r.host_user_id
  having max(r.created_at) between now() - interval '7 days' and now() - interval '24 hours'
  union all
  select f.user_id, 'first_party', 'first_room', '', 9, true, null, null
  from public.refresh_token_families f
  where f.channel = 'extension'
    and not exists (select 1 from members m where m.user_id = f.user_id) -- it explains the free limits
    and not exists (select 1 from public.rooms r where r.host_user_id = f.user_id)
    and not exists (select 1 from public.room_companion_pairs c where f.user_id in (c.first_user_id, c.second_user_id))
  group by f.user_id
  having min(f.created_at) between now() - interval '7 days' and now() - interval '24 hours'
  union all
  select n.id, 'first_party', 'install_help', '', 10, true, null, null
  from newcomers n where n.created_at <= now() - interval '3 days'
  union all
  select n.id, 'first_party', 'install', '', 11, true, null, null
  from newcomers n where n.created_at >= now() - interval '48 hours'
$$;

-- Reserves the next emails. p_only_emails limits a test site to approved inboxes.
create function public.claim_campaign_emails_v1(p_limit integer, p_include_opt_in boolean, p_only_emails text[])
returns table (id uuid, lease_token uuid, email text, display_name text, email_key text,
  plan_code text, ends_at timestamptz, unsubscribe_token uuid, language text)
language plpgsql security definer set search_path='' set lock_timeout='3s' set statement_timeout='8s' as $$
#variable_conflict use_column
begin
  if p_limit is null or p_limit not between 1 and 20 or p_include_opt_in is null then
    raise exception 'EMAIL_CLAIM_INVALID';
  end if;
  -- One claimer at a time keeps the daily and per-person limits exact.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('anidachi:campaign-emails', 0));
  update public.email_sends s set status = 'unknown', lease_token = null, leased_until = null,
    finished_at = now(), error_code = 'lease_expired'
  where s.status = 'sending' and s.leased_until < now();

  return query
  with due as (
    select distinct on (c.user_id) c.*, u.email, u.display_name, p.unsubscribe_token, m.daily_limit,
      -- A language picked in the menu wins over the page they signed in on.
      coalesce(u.site_locale, l.language, 'en') as language
    from public.campaign_email_candidates_v1() c
    join public.email_campaigns m on m.campaign = c.campaign and m.enabled
    join public.users u on u.id = c.user_id
    left join public.email_preferences p on p.user_id = c.user_id
    left join public.email_languages l on l.user_id = c.user_id
    left join public.email_sends s on s.user_id = c.user_id and s.email_key = c.email_key and s.event_key = c.event_key
    where (s.id is null or (s.status = 'retry' and s.next_attempt_at <= now()))
      and (p_only_emails is null or pg_catalog.lower(u.email) = any(p_only_emails))
      and (not c.needs_opt_in or (
        p_include_opt_in and p.opted_in
        and exists (select 1 from public.account_verified_emails v
          where v.user_id = u.id and pg_catalog.lower(v.email) = pg_catalog.lower(u.email))
        -- Billing emails count here too, so a tip never lands right behind one.
        and not exists (select 1 from public.email_sends x where x.user_id = u.id
          and x.status in ('sending', 'sent', 'unknown') and x.attempted_at > now() - interval '48 hours')
        and (u.created_at < now() - interval '7 days' or 3 > (
          select count(*) from public.email_sends x where x.user_id = u.id and x.needs_opt_in
            and x.status in ('sending', 'sent', 'unknown')))
      ))
    order by c.user_id, c.priority
  ), ranked as (
    select d.*, row_number() over (partition by d.campaign order by d.priority, d.user_id) as place,
      (select count(*) from public.email_sends x where x.campaign = d.campaign
        and x.status in ('sending', 'sent', 'unknown') and x.attempted_at > now() - interval '24 hours') as used
    from due d
  ), chosen as (
    select * from ranked r where r.used + r.place <= r.daily_limit order by r.priority, r.user_id limit p_limit
  ), claimed as (
    insert into public.email_sends as s (user_id, campaign, email_key, event_key, needs_opt_in,
      status, attempts, lease_token, leased_until, attempted_at)
    select c.user_id, c.campaign, c.email_key, c.event_key, c.needs_opt_in,
      'sending', 1, gen_random_uuid(), now() + interval '5 minutes', now() from chosen c
    on conflict (user_id, email_key, event_key) do update set status = 'sending', attempts = s.attempts + 1,
      lease_token = excluded.lease_token, leased_until = excluded.leased_until,
      attempted_at = excluded.attempted_at, next_attempt_at = null, error_code = null
    returning s.id, s.user_id, s.email_key, s.event_key, s.lease_token
  )
  select k.id, k.lease_token, c.email, c.display_name, c.email_key, c.plan_code, c.ends_at, c.unsubscribe_token, c.language
  from claimed k join chosen c on c.user_id = k.user_id and c.email_key = k.email_key and c.event_key = k.event_key
  order by c.priority, c.user_id;
end $$;

-- release: nothing left our server (no connection or login), so it costs no attempt.
create function public.finish_campaign_email_v1(p_id uuid, p_lease_token uuid, p_outcome text, p_error_code text)
returns text language plpgsql security definer set search_path='' set lock_timeout='3s' set statement_timeout='5s' as $$
declare r public.email_sends%rowtype; result text;
begin
  if p_outcome is null or p_outcome not in ('sent', 'retry', 'failed', 'unknown', 'release') then
    raise exception 'EMAIL_OUTCOME_INVALID';
  end if;
  select * into r from public.email_sends where id = p_id for update;
  if not found or r.lease_token is distinct from p_lease_token or p_lease_token is null then return 'stale'; end if;
  result := case when p_outcome = 'release' then 'retry'
    when p_outcome = 'retry' and r.attempts >= 3 then 'failed' else p_outcome end;
  update public.email_sends set status = result, lease_token = null, leased_until = null, error_code = p_error_code,
    attempts = case when p_outcome = 'release' then greatest(r.attempts - 1, 0) else r.attempts end,
    next_attempt_at = case when result <> 'retry' then null
      when p_outcome = 'release' then now() else now() + interval '15 minutes' * (r.attempts * r.attempts) end,
    finished_at = case when result = 'retry' then null else now() end
  where id = p_id;
  return result;
end $$;

-- An empty sign-in box is only a default, so it never overrides an earlier choice.
create function public.set_email_preference_v1(p_user_id uuid, p_opted_in boolean, p_source text, p_wording text)
returns boolean language sql security definer set search_path='' set lock_timeout='3s' set statement_timeout='5s' as $$
  insert into public.email_preferences as p (user_id, opted_in, source, wording, opted_in_at, opted_out_at)
  values (p_user_id, p_opted_in, p_source, p_wording,
    case when p_opted_in then now() end, case when not p_opted_in then now() end)
  on conflict (user_id) do update set opted_in = excluded.opted_in, source = excluded.source,
    wording = case when excluded.opted_in then excluded.wording else p.wording end,
    opted_in_at = coalesce(excluded.opted_in_at, p.opted_in_at),
    opted_out_at = coalesce(excluded.opted_out_at, p.opted_out_at)
  where not (p_opted_in and p_source = 'sign_in');
  select opted_in from public.email_preferences where user_id = p_user_id
$$;

create function public.set_email_language_v1(p_user_id uuid, p_language text)
returns void language sql security definer set search_path='' set lock_timeout='3s' set statement_timeout='5s' as $$
  insert into public.email_languages (user_id, language) values (p_user_id, p_language)
  on conflict (user_id) do update set language = excluded.language, updated_at = now()
$$;

create function public.unsubscribe_email_v1(p_token uuid)
returns boolean language plpgsql security definer set search_path='' set lock_timeout='3s' set statement_timeout='5s' as $$
begin
  update public.email_preferences set opted_out_at = case when opted_in then now() else opted_out_at end,
    source = case when opted_in then 'unsubscribe_link' else source end, opted_in = false
  where unsubscribe_token = p_token;
  return found;
end $$;

-- Operator only. Switching a campaign on marks everyone who already matches a
-- billing email as skipped, so old subscribers are not thanked or told they
-- cancelled. To pause: update email_campaigns set enabled = false.
create function public.start_email_campaign_v1(p_campaign text)
returns integer language plpgsql security definer set search_path='' as $$
declare was_on boolean; skipped integer := 0;
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('anidachi:campaign-emails', 0));
  select enabled into was_on from public.email_campaigns where campaign = p_campaign for update;
  if not found then raise exception 'EMAIL_CAMPAIGN_UNKNOWN'; end if;
  if not was_on then
    insert into public.email_sends(user_id, campaign, email_key, event_key, needs_opt_in, status, finished_at)
    select c.user_id, c.campaign, c.email_key, c.event_key, c.needs_opt_in, 'skipped', now()
    from public.campaign_email_candidates_v1() c where c.campaign = p_campaign and not c.needs_opt_in
    on conflict (user_id, email_key, event_key) do nothing;
    get diagnostics skipped = row_count;
  end if;
  update public.email_campaigns set enabled = true, started_at = coalesce(started_at, now()) where campaign = p_campaign;
  return skipped;
end $$;

revoke all on function public.campaign_email_candidates_v1(), public.claim_campaign_emails_v1(integer, boolean, text[]),
  public.finish_campaign_email_v1(uuid, uuid, text, text), public.set_email_preference_v1(uuid, boolean, text, text),
  public.set_email_language_v1(uuid, text), public.unsubscribe_email_v1(uuid), public.start_email_campaign_v1(text)
  from public, anon, authenticated, service_role;
grant execute on function public.claim_campaign_emails_v1(integer, boolean, text[]),
  public.finish_campaign_email_v1(uuid, uuid, text, text), public.set_email_preference_v1(uuid, boolean, text, text),
  public.set_email_language_v1(uuid, text), public.unsubscribe_email_v1(uuid) to service_role;
notify pgrst, 'reload schema';
commit;
