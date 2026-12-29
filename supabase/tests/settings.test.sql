-- Settings: the owner edits the business GSTIN/name and a shop's details. Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(12);

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000a1', 'owner@test.invalid'),
  ('00000000-0000-4000-8000-0000000000a2', 'staff@test.invalid'),
  ('00000000-0000-4000-8000-0000000000b1', 'other@test.invalid');
insert into businesses (id, name) values
  ('00000000-0000-4000-8000-00000000000a', 'A'),
  ('00000000-0000-4000-8000-00000000000b', 'B');
insert into shops (id, business_id, name, invoice_code) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-00000000000a', 'A1', 'A1'),
  ('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-00000000000b', 'B1', 'B1');
insert into staff (business_id, user_id, role, shop_id, name) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a1', 'owner', null, 'Owner'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', 'staff', '00000000-0000-4000-8000-000000000001', 'Staff'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b1', 'owner', null, 'Other');

create function pg_temp.act_as(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-8000-0000000000' || p_user, 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.act_as(text) to authenticated;

set local role authenticated;

-- Owner edits the business
select pg_temp.act_as('a1');
select lives_ok($$select save_business('{"name":"New Co","gstin":"27abcde1234f1z5"}')$$,
  'the owner can save the business details');
select is((select name from businesses where id = '00000000-0000-4000-8000-00000000000a'), 'New Co',
  'the business name is saved');
select is((select gstin from businesses where id = '00000000-0000-4000-8000-00000000000a'), '27ABCDE1234F1Z5',
  'the GSTIN is stored in upper case');
select lives_ok($$select save_business('{"name":"New Co","gstin":""}')$$, 'an empty GSTIN is allowed');
select is((select gstin from businesses where id = '00000000-0000-4000-8000-00000000000a'), null,
  'an empty GSTIN clears it');
select throws_ok($$select save_business('{"name":"New Co","gstin":"nope"}')$$, 'P0001', 'bad_gstin',
  'a malformed GSTIN is refused');
select throws_ok($$select save_business('{"name":"  ","gstin":""}')$$, 'P0001', 'name_needed',
  'an empty business name is refused');

-- Owner edits a shop
select lives_ok($$select save_shop('{"shopId":"00000000-0000-4000-8000-000000000001","name":"Main Branch","address":"MG Road","phone":"02012345"}')$$,
  'the owner can save a shop');
select is((select address from shops where id = '00000000-0000-4000-8000-000000000001'), 'MG Road',
  'the shop address is saved');

-- Staff and other businesses cannot
select pg_temp.act_as('a2');
select throws_ok($$select save_business('{"name":"Hack","gstin":""}')$$, 'P0001', 'not_allowed',
  'staff cannot edit the business');
select throws_ok($$select save_shop('{"shopId":"00000000-0000-4000-8000-000000000001","name":"Hack"}')$$,
  'P0001', 'not_allowed', 'staff cannot edit a shop');
select pg_temp.act_as('b1');
select throws_ok($$select save_shop('{"shopId":"00000000-0000-4000-8000-000000000001","name":"Hack"}')$$,
  'P0001', 'not_allowed', 'another business cannot edit this shop');

select * from finish();
rollback;
