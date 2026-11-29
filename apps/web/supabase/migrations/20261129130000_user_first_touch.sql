-- Where each new account came from, saved once when the account is created.
-- Mirrors the first-touch fields already sent with the Amplitude sign_up event
-- (anidachi_first_touch cookie), so product data can be split by landing page.
-- Private: service role only. Rollback: drop table public.user_first_touch.
set lock_timeout='5s';
set statement_timeout='30s';

create table public.user_first_touch (
  user_id uuid primary key references public.users(id) on delete cascade,
  provider text not null check (provider in ('google', 'discord', 'email')),
  flow text not null check (flow ~ '^[a-z_]{1,40}$'),
  landing_path text check (landing_path is null or (pg_catalog.left(landing_path, 1) = '/' and pg_catalog.char_length(landing_path) <= 200)),
  referrer_host text check (referrer_host is null or pg_catalog.char_length(referrer_host) <= 100),
  utm text check (utm is null or pg_catalog.char_length(utm) <= 300),
  captured_at timestamptz not null default now()
);

alter table public.user_first_touch enable row level security;
revoke all on public.user_first_touch from public, anon, authenticated;
grant select, insert on public.user_first_touch to service_role;
