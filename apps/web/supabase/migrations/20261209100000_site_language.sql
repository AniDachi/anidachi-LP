begin;
set local lock_timeout = '5s';
alter table public.users add column site_locale text
  constraint users_site_locale_check check (site_locale in ('en','de','pt-BR'));

-- Extend the existing private projection in place, keeping grants and the same read budget.
create or replace function web_pool.identity_by_id(p_id uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select to_jsonb(t) from (
    select id, email, display_name, avatar_url, plan, site_locale
    from public.users where id = p_id
  ) as t
$$;
commit;
