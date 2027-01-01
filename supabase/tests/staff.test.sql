-- Staff: the owner adds, moves and switches off staff. Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(34);

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000a1', 'owner@test.invalid'),
  ('00000000-0000-4000-8000-0000000000a2', 'staff@test.invalid'),
  ('00000000-0000-4000-8000-0000000000b1', 'other@test.invalid'),
  ('00000000-0000-4000-8000-0000000000c1', '6000000001@login.invalid');
insert into businesses (id, name) values
  ('00000000-0000-4000-8000-00000000000a', 'A'),
  ('00000000-0000-4000-8000-00000000000b', 'B');
insert into shops (id, business_id, name, invoice_code, active) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-00000000000a', 'A1', 'A1', true),
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-00000000000a', 'A2', 'A2', true),
  ('00000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-00000000000a', 'Closed', 'A4', false),
  ('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-00000000000b', 'B1', 'B1', true);
insert into staff (id, business_id, user_id, role, shop_id, name) values
  ('00000000-0000-4000-8000-0000000001a1', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a1', 'owner', null, 'Owner'),
  ('00000000-0000-4000-8000-0000000001a2', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', 'staff', '00000000-0000-4000-8000-000000000001', 'Staff'),
  ('00000000-0000-4000-8000-0000000001b1', '00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b1', 'owner', null, 'Other');

create function pg_temp.act_as(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-8000-0000000000' || p_user, 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.act_as(text) to authenticated;
-- A new staff member as the app sends it, with some parts changed.
create function pg_temp.person(p_change jsonb default '{}') returns jsonb language sql as $$
  select '{"id":"00000000-0000-4000-8000-0000000001c1","name":" Ravi ","phone":"6000000001","shopId":"00000000-0000-4000-8000-000000000001"}'::jsonb || p_change;
$$;
grant execute on function pg_temp.person(jsonb) to service_role;

-- Only the Edge Function may reach the login functions
select ok(not has_function_privilege('authenticated', 'public.check_new_staff(uuid, jsonb)', 'execute'), 'the app cannot call check_new_staff');
select ok(not has_function_privilege('authenticated', 'public.add_staff(uuid, uuid, jsonb)', 'execute'), 'the app cannot call add_staff');
select ok(not has_function_privilege('authenticated', 'public.staff_login(uuid, uuid)', 'execute'), 'the app cannot call staff_login');
select ok(not has_function_privilege('anon', 'public.save_staff(jsonb)', 'execute'), 'save_staff needs a login');
select ok(not has_function_privilege('anon', 'public.set_staff_active(uuid, boolean)', 'execute'), 'set_staff_active needs a login');

set local role service_role;

select is(check_new_staff('00000000-0000-4000-8000-0000000000a1', pg_temp.person('{"phone":"6000000009"}')),
  '{"login":"6000000009@login.invalid","userId":null}'::jsonb, 'a free number has no login yet');
select is(check_new_staff('00000000-0000-4000-8000-0000000000a1', pg_temp.person())->>'userId',
  '00000000-0000-4000-8000-0000000000c1', 'a login left over from a stopped save is found again');
select throws_ok($$select check_new_staff('00000000-0000-4000-8000-0000000000a2', pg_temp.person())$$, 'P0001', 'not_allowed', 'staff cannot add staff');
select throws_ok($$select check_new_staff(null, pg_temp.person())$$, 'P0001', 'not_allowed', 'nobody cannot add staff');
select throws_ok($$select check_new_staff('00000000-0000-4000-8000-0000000000a1', pg_temp.person('{"name":" "}'))$$, 'P0001', 'name_needed', 'a name is needed');
select throws_ok($$select check_new_staff('00000000-0000-4000-8000-0000000000a1', pg_temp.person('{"phone":"12345"}'))$$, 'P0001', 'bad_mobile', 'a real mobile number is needed');
select throws_ok($$select check_new_staff('00000000-0000-4000-8000-0000000000a1', pg_temp.person('{"shopId":"00000000-0000-4000-8000-000000000003"}'))$$, 'P0001', 'not_allowed', 'not in another business''s shop');
select throws_ok($$select check_new_staff('00000000-0000-4000-8000-0000000000a1', pg_temp.person('{"shopId":"00000000-0000-4000-8000-000000000004"}'))$$, 'P0001', 'not_allowed', 'not in a closed shop');

select throws_ok($$select add_staff('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000b1', pg_temp.person())$$, 'P0001', 'bad_request', 'only the login with that number can be linked');
select lives_ok($$select add_staff('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000c1', pg_temp.person())$$, 'the owner can add staff');
select lives_ok($$select add_staff('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000c1', pg_temp.person())$$, 'the same save twice is fine');
select results_eq($$select role::text, name, phone, active from staff where user_id = '00000000-0000-4000-8000-0000000000c1'$$,
  $$values ('staff', 'Ravi', '6000000001', true)$$, 'saved once, as staff, with the name tidied');
select throws_ok($$select check_new_staff('00000000-0000-4000-8000-0000000000a1', pg_temp.person('{"name":"Someone"}'))$$, 'P0001', 'staff_saved', 'the same save with other details is refused');
select throws_ok($$select check_new_staff('00000000-0000-4000-8000-0000000000a1', pg_temp.person('{"id":"00000000-0000-4000-8000-0000000001c2"}'))$$, 'P0001', 'phone_used', 'a number can have only one login');
select throws_ok($$select check_new_staff('00000000-0000-4000-8000-0000000000b1', pg_temp.person('{"shopId":"00000000-0000-4000-8000-000000000003"}'))$$, 'P0001', 'phone_used', 'another business cannot take the number over');

-- Password
select is(staff_login('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000001a2'),
  '00000000-0000-4000-8000-0000000000a2', 'the owner can set a staff password');
select throws_ok($$select staff_login('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000001a1')$$, 'P0001', 'not_allowed', 'an owner''s password is not set this way');
select throws_ok($$select staff_login('00000000-0000-4000-8000-0000000000b1', '00000000-0000-4000-8000-0000000001a2')$$, 'P0001', 'not_allowed', 'not for another business''s staff');
select throws_ok($$select staff_login('00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-0000000001a2')$$, 'P0001', 'not_allowed', 'staff cannot set a password');

-- Name, shop, on and off
reset role;
set local role authenticated;
select pg_temp.act_as('a1');
select lives_ok($$select save_staff('{"staffId":"00000000-0000-4000-8000-0000000001a2","name":"Sunil","shopId":"00000000-0000-4000-8000-000000000002"}')$$, 'the owner can rename and move staff');
select pg_temp.act_as('a2');
select results_eq('select name from shops', $$values ('A2')$$, 'moved staff see only the new shop');
select throws_ok($$select save_staff('{"staffId":"00000000-0000-4000-8000-0000000001a2","name":"X","shopId":"00000000-0000-4000-8000-000000000001"}')$$, 'P0001', 'not_allowed', 'staff cannot move themselves');
select pg_temp.act_as('b1');
select throws_ok($$select save_staff('{"staffId":"00000000-0000-4000-8000-0000000001a2","name":"X","shopId":"00000000-0000-4000-8000-000000000003"}')$$, 'P0001', 'not_allowed', 'another business cannot change them');
select throws_ok($$select set_staff_active('00000000-0000-4000-8000-0000000001a2', false)$$, 'P0001', 'not_allowed', 'another business cannot switch them off');
select pg_temp.act_as('a1');
select throws_ok($$select set_staff_active('00000000-0000-4000-8000-0000000001a1', false)$$, 'P0001', 'not_allowed', 'an owner cannot be switched off, so nobody is locked out');
select lives_ok($$select set_staff_active('00000000-0000-4000-8000-0000000001a2', false)$$, 'the owner can switch staff off');
select pg_temp.act_as('a2');
select is((select count(*)::int from shops) + (select count(*)::int from staff), 0, 'switched off, they see nothing');
select pg_temp.act_as('a1');
select set_staff_active('00000000-0000-4000-8000-0000000001a2', true);
select pg_temp.act_as('a2');
select is((select count(*)::int from shops), 1, 'switched on again, they see their shop');
select throws_ok($$select set_staff_active('00000000-0000-4000-8000-0000000001a2', false)$$, 'P0001', 'not_allowed', 'staff cannot switch logins off');

select * from finish();
rollback;
