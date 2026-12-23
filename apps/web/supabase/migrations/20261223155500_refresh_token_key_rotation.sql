-- Both candidates are server-derived hashes. Only a committed retry may use
-- the alternate. v1 remains the sole authority for rotation, expiry and replay.
create function public.rotate_refresh_token_family_v2(
  p_token_hash text,
  p_successor_token_hash text,
  p_other_hash text,
  p_channel text
)
returns table (
  rotation_outcome text,
  user_id uuid,
  family_id uuid,
  use_other boolean
)
language plpgsql
security invoker
set search_path = ''
set lock_timeout = '3s'
as $$
declare
  chosen uuid;
  matching boolean;
begin
  if p_channel is null or p_channel not in ('website', 'extension')
    or p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$'
    or p_successor_token_hash is null or p_successor_token_hash !~ '^[0-9a-f]{64}$'
    or p_other_hash is null or p_other_hash !~ '^[0-9a-f]{64}$'
    or p_other_hash = p_successor_token_hash
  then
    return query select 'invalid'::text, null::uuid, null::uuid, false;
    return;
  end if;

  select f.id into chosen
  from public.refresh_token_families f
  where f.channel = p_channel and (
    f.current_token_hash = p_token_hash or f.id = (
      select l.family_id from public.refresh_token_lineage l
      where l.token_hash = p_token_hash
    )
  )
  limit 1;
  if chosen is null then
    return query select 'invalid'::text, null::uuid, null::uuid, false;
    return;
  end if;

  perform 1 from public.refresh_token_families f where f.id = chosen for update;
  -- A separate statement after acquiring the lock sees a concurrent winner.
  select exists (
    select 1 from public.refresh_token_lineage l
    where l.family_id = chosen and l.token_hash = p_token_hash
      and l.successor_token_hash = p_other_hash
  ) into matching;

  return query
    select r.rotation_outcome, r.user_id, r.family_id, matching and r.rotation_outcome = 'reused'
    from public.rotate_refresh_token_family_v1(
      p_token_hash,
      case when matching then p_other_hash else p_successor_token_hash end,
      p_channel
    ) r;
end
$$;

revoke all on function public.rotate_refresh_token_family_v2(text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.rotate_refresh_token_family_v2(text, text, text, text)
  to service_role;
