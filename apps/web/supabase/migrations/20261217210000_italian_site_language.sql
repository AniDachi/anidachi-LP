-- Accept Italian preferences without rewriting existing accounts.
begin;
set local lock_timeout = '5s';
alter table public.users
  drop constraint users_site_locale_check,
  add constraint users_site_locale_check
    check (site_locale in ('en', 'de', 'pt-BR', 'es', 'fr', 'ko', 'it')) not valid;
commit;

-- Validate existing values separately to keep the exclusive lock short.
begin;
set local lock_timeout = '5s';
alter table public.users validate constraint users_site_locale_check;
commit;
