create extension if not exists pgtap with schema extensions;
begin;
set role postgres;
set search_path = public, extensions;
select no_plan();

select ok(
  not has_function_privilege('anon', 'public.rotate_refresh_token_family_v2(text,text,text,text)', 'execute')
  and not has_function_privilege('authenticated', 'public.rotate_refresh_token_family_v2(text,text,text,text)', 'execute')
  and has_function_privilege('service_role', 'public.rotate_refresh_token_family_v2(text,text,text,text)', 'execute'),
  'only the backend can rotate with two candidates'
);
insert into public.users (id, email, display_name)
values ('70000000-0000-4000-8000-000000000099', 'rotation-v2@example.test', 'Rotation');

set role service_role;
select public.create_refresh_token_family_v1(
  '70000000-0000-4000-8000-000000000099', 'website', repeat('a', 64)
);
select is(
  (select rotation_outcome from public.rotate_refresh_token_family_v2(
    repeat('a',64), repeat('b',64), repeat('c',64), 'extension')),
  'invalid', 'a different channel cannot rotate the family'
);
select is(
  (select rotation_outcome from public.rotate_refresh_token_family_v2(
    repeat('a',64), repeat('b',64), repeat('b',64), 'website')),
  'invalid', 'duplicate candidates do not consume the token'
);
select is(
  (select rotation_outcome from public.rotate_refresh_token_family_v1(
    repeat('a',64), repeat('b',64), 'website')),
  'rotated', 'the single-key sender continues to work'
);
select ok(
  (select rotation_outcome = 'reused' and use_other from public.rotate_refresh_token_family_v2(
    repeat('a',64), repeat('c',64), repeat('b',64), 'website')),
  'the opposite sender returns the committed token on retry'
);
select ok(
  (select rotation_outcome = 'rotated' and not use_other from public.rotate_refresh_token_family_v2(
    repeat('b',64), repeat('c',64), repeat('d',64), 'website')),
  'only the active key may create a successor'
);
select ok(
  (select rotation_outcome = 'reused' and not use_other from public.rotate_refresh_token_family_v2(
    repeat('b',64), repeat('c',64), repeat('d',64), 'website')),
  'same-key retry works'
);
select ok(
  (select rotation_outcome = 'replayed' and not use_other and user_id is null
   from public.rotate_refresh_token_family_v2(repeat('a',64), repeat('d',64), repeat('b',64), 'website')),
  'a second rotation closes the earlier retry window'
);
select is(
  (select rotation_outcome from public.rotate_refresh_token_family_v1(
    repeat('c',64), repeat('d',64), 'website')),
  'invalid', 'the old endpoint observes the same revocation'
);
select public.create_refresh_token_family_v1(
  '70000000-0000-4000-8000-000000000099', 'extension', repeat('f',64), null,
  clock_timestamp() - interval '1 minute'
);
select is(
  (select rotation_outcome from public.rotate_refresh_token_family_v1(
    repeat('f',64), repeat('e',64), 'extension', clock_timestamp() - interval '10 seconds')),
  'rotated', 'extension rotation recorded at the time boundary'
);
select ok(
  (select rotation_outcome = 'replayed' and not use_other and user_id is null
   from public.rotate_refresh_token_family_v2(repeat('f',64), repeat('d',64), repeat('e',64), 'extension')),
  'matching the other hash never extends the ten-second retry window'
);
set role postgres;
select * from finish();
rollback;
