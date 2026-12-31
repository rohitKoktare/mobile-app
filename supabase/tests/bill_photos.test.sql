-- Vendor bill photos: anyone in the business can add one, only the owner can open them or attach one
-- to a saved bill. Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(14);

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000a1', 'owner@test.invalid'),
  ('00000000-0000-4000-8000-0000000000a2', 'staff@test.invalid'),
  ('00000000-0000-4000-8000-0000000000b1', 'other@test.invalid');
insert into businesses (id, name) values
  ('00000000-0000-4000-8000-00000000000a', 'A'), ('00000000-0000-4000-8000-00000000000b', 'B');
insert into shops (id, business_id, name, invoice_code) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-00000000000a', 'A1', 'A1'),
  ('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-00000000000b', 'B1', 'B1');
insert into staff (business_id, user_id, role, shop_id, name) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a1', 'owner', null, 'Owner'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', 'staff', '00000000-0000-4000-8000-000000000001', 'Staff'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b1', 'owner', null, 'Other');
insert into vendors (id, business_id, name) values
  ('00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-00000000000a', 'Sample Distributors');
insert into purchases (id, business_id, shop_id, vendor_id, kind, bill_number, bill_date) values
  ('00000000-0000-4000-8000-000000000101', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001',
   '00000000-0000-4000-8000-0000000000c1', 'vendor_bill', 'SD-1042', '2026-12-28'),
  ('00000000-0000-4000-8000-000000000102', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001',
   null, 'opening', null, '2026-12-28');

create function pg_temp.act_as(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-8000-0000000000' || p_user, 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.act_as(text) to authenticated;
set local role authenticated;

-- Attaching a photo to a saved bill
select pg_temp.act_as('a2');
select throws_ok($$select set_purchase_photo('{"purchaseId": "00000000-0000-4000-8000-000000000101", "photoPath": "00000000-0000-4000-8000-00000000000a/one"}')$$,
  'P0001', 'not_allowed', 'staff cannot attach a photo to a saved bill');
select pg_temp.act_as('b1');
select throws_ok($$select set_purchase_photo('{"purchaseId": "00000000-0000-4000-8000-000000000101", "photoPath": "00000000-0000-4000-8000-00000000000b/one"}')$$,
  'P0001', 'not_allowed', 'another business''s owner cannot touch the bill');
select pg_temp.act_as('a1');
select throws_ok($$select set_purchase_photo('{"purchaseId": "00000000-0000-4000-8000-000000000101", "photoPath": "00000000-0000-4000-8000-00000000000b/one"}')$$,
  'P0001', 'not_allowed', 'a photo from another business''s folder is refused');
select throws_ok($$select set_purchase_photo('{"purchaseId": "00000000-0000-4000-8000-000000000102", "photoPath": "00000000-0000-4000-8000-00000000000a/one"}')$$,
  'P0001', 'not_allowed', 'opening stock has no vendor bill to photograph');
select throws_ok($$select set_purchase_photo('{"purchaseId": "00000000-0000-4000-8000-000000000101"}')$$,
  'P0001', 'not_allowed', 'a photo is needed');
select lives_ok($$select set_purchase_photo('{"purchaseId": "00000000-0000-4000-8000-000000000101", "photoPath": "00000000-0000-4000-8000-00000000000a/one"}')$$,
  'the owner attaches a photo');
select is((select photo_path from purchases where id = '00000000-0000-4000-8000-000000000101'),
  '00000000-0000-4000-8000-00000000000a/one', 'the bill points at the photo');
select lives_ok($$select set_purchase_photo('{"purchaseId": "00000000-0000-4000-8000-000000000101", "photoPath": "00000000-0000-4000-8000-00000000000a/two"}')$$,
  'the owner replaces an unreadable photo');
select is((select photo_path from purchases where id = '00000000-0000-4000-8000-000000000101'),
  '00000000-0000-4000-8000-00000000000a/two', 'the bill points at the new photo');

-- The photo files themselves
select pg_temp.act_as('a2');
select lives_ok($$insert into storage.objects (bucket_id, name) values ('vendor-bills', '00000000-0000-4000-8000-00000000000a/two')$$,
  'staff can upload a bill photo for their business');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('vendor-bills', '00000000-0000-4000-8000-00000000000b/three')$$,
  '42501', null, 'nobody can upload into another business''s folder');
select is_empty($$select 1 from storage.objects where bucket_id = 'vendor-bills'$$, 'staff cannot open bill photos, which show cost');
select pg_temp.act_as('a1');
select is((select count(*) from storage.objects where bucket_id = 'vendor-bills'), 1::bigint, 'the owner can open the business''s bill photos');
select pg_temp.act_as('b1');
select is_empty($$select 1 from storage.objects where bucket_id = 'vendor-bills'$$, 'another business''s owner cannot open them');

select * from finish();
rollback;
