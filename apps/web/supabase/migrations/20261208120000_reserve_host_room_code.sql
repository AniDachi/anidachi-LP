begin;
set local lock_timeout = '5s';
set local statement_timeout = '30s';

-- Both entry points lock and authorize the room before allocating an alias.
create function room_codes.allocate_locked(p_room_id text)
returns text language plpgsql security invoker set search_path = '' as $$
declare
  result text;
  candidate integer;
begin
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

revoke all on function room_codes.allocate_locked(text) from public, anon, authenticated, service_role;

-- Keep the live participant endpoint compatible with older builds and guests.
create or replace function public.issue_room_code_v1(p_room_id text, p_user_id uuid)
returns text language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.rooms r
  where r.room_id = p_room_id and r.status = 'live' and r.ended_at is null
    and exists (select 1 from public.active_room_sessions a
                where a.room_id = r.room_id and a.user_id = p_user_id)
  for update of r;
  if not found then return null; end if;
  return room_codes.allocate_locked(p_room_id);
end;
$$;

-- Only the current host admission can reserve early. Resolution still requires
-- a live room, including when the host never finishes joining the lobby.
create function public.reserve_host_room_code_v1(
  p_room_id text, p_user_id uuid, p_participant_session_id text
) returns text language plpgsql security definer set search_path = '' as $$
begin
  -- Same account-before-room lock order as host confirmation and takeover.
  perform 1 from public.users where id = p_user_id for no key update;
  perform 1 from public.rooms r
  where r.room_id = p_room_id and r.host_user_id = p_user_id
    and r.status in ('lobby', 'live') and r.ended_at is null
    and exists (select 1 from public.active_room_sessions a
                where a.room_id = r.room_id and a.user_id = p_user_id
                  and a.role = 'host' and a.participant_session_id = p_participant_session_id)
  for update of r;
  if not found then return null; end if;
  return room_codes.allocate_locked(p_room_id);
end;
$$;

revoke all on function public.reserve_host_room_code_v1(text,uuid,text) from public, anon, authenticated;
grant execute on function public.reserve_host_room_code_v1(text,uuid,text) to service_role;
commit;
