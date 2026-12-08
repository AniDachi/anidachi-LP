begin;

-- A code is an alias for an invitation, never a room/session credential.
create schema room_codes;
revoke all on schema room_codes from public, anon, authenticated, service_role;
create table room_codes.aliases (
  room_id text primary key references public.rooms(room_id) on delete cascade,
  code text not null unique check (code ~ '^[0-9]{6}$')
);
create table room_codes.attempts (
  bucket text primary key,
  expires_at timestamptz not null,
  hits integer not null
);
create index room_code_attempt_expiry on room_codes.attempts(expires_at);
alter table room_codes.aliases enable row level security;
alter table room_codes.attempts enable row level security;

create function public.issue_room_code_v1(p_room_id text, p_user_id uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare
  result text;
  candidate integer;
begin
  -- Serialize first opens in one room. Historical room_members is insufficient.
  perform 1 from public.rooms r
  where r.room_id = p_room_id and r.status = 'live' and r.ended_at is null
    and exists (select 1 from public.active_room_sessions a
                where a.room_id = r.room_id and a.user_id = p_user_id)
  for update of r;
  if not found then return null; end if;

  select code into result from room_codes.aliases where room_id = p_room_id;
  if found then return result; end if;

  -- Do not recycle yesterday's invitations immediately. Closing itself needs
  -- no trigger or job: lookup checks the authoritative room on every attempt.
  delete from room_codes.aliases c using public.rooms r
    where c.room_id = r.room_id and r.ended_at < now() - interval '24 hours';
  delete from room_codes.attempts where expires_at <= now();

  for i in 1..32 loop
    -- First 20 random bits of a v4 UUID. Rejection keeps all six digits uniform.
    candidate := ('x' || left(gen_random_uuid()::text, 5))::bit(20)::integer;
    continue when candidate >= 1000000;
    insert into room_codes.aliases(room_id, code)
      values (p_room_id, lpad(candidate::text, 6, '0'))
      on conflict (code) do nothing returning code into result;
    if found then return result; end if;
  end loop;
  raise exception 'room_code_capacity';
end;
$$;

-- Fixed windows are shared by all web instances. The caller supplies only a
-- keyed network digest; no raw IP or guessed code is stored in these counters.
create function room_codes.take_attempt(p_bucket text, p_limit integer, p_window interval)
returns boolean language plpgsql set search_path = '' as $$
begin
  insert into room_codes.attempts as a(bucket, expires_at, hits)
    values (p_bucket, now() + p_window, 1)
    on conflict (bucket) do update set
      hits = case when a.expires_at <= now() then 1 else a.hits + 1 end,
      expires_at = case when a.expires_at <= now() then excluded.expires_at else a.expires_at end
    where a.expires_at <= now() or a.hits < p_limit;
  return found;
end;
$$;

create function public.resolve_room_code_v1(p_code text, p_network text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  destination jsonb;
begin
  if p_code is null or p_code !~ '^[0-9]{6}$' or p_network is null or p_network !~ '^[a-f0-9]{64}$' then
    return null;
  end if;
  if not room_codes.take_attempt('minute:' || p_network, 8, interval '1 minute')
    or not room_codes.take_attempt('hour:' || p_network, 40, interval '1 hour')
    or not room_codes.take_attempt('global:minute', 300, interval '1 minute')
    or not room_codes.take_attempt('global:hour', 2000, interval '1 hour') then
    return '{"limited":true}'::jsonb;
  end if;
  select jsonb_build_object('roomId', r.room_id, 'lobby', r.lobby_provider)
    into destination from room_codes.aliases c join public.rooms r using (room_id)
    where c.code = p_code and r.status = 'live' and r.ended_at is null;
  return destination;
end;
$$;

revoke all on all tables in schema room_codes from public, anon, authenticated, service_role;
revoke all on function room_codes.take_attempt(text,integer,interval) from public, anon, authenticated, service_role;
revoke all on function public.issue_room_code_v1(text,uuid), public.resolve_room_code_v1(text,text) from public, anon, authenticated;
grant execute on function public.issue_room_code_v1(text,uuid), public.resolve_room_code_v1(text,text) to service_role;
commit;
