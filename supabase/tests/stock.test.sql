-- Stock: the product list and one product in detail. Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(21);

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000a1', 'owner@test.invalid'),
  ('00000000-0000-4000-8000-0000000000a2', 'staff@test.invalid'),
  ('00000000-0000-4000-8000-0000000000b1', 'other@test.invalid');
insert into businesses (id, name) values
  ('00000000-0000-4000-8000-00000000000a', 'A'),
  ('00000000-0000-4000-8000-00000000000b', 'B');
insert into shops (id, business_id, name, invoice_code) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-00000000000a', 'A1', 'A1'),
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-00000000000a', 'A2', 'A2'),
  ('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-00000000000b', 'B1', 'B1');
insert into staff (business_id, user_id, role, shop_id, name) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a1', 'owner', null, 'Owner'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', 'staff', '00000000-0000-4000-8000-000000000001', 'Staff'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b1', 'owner', null, 'Other');

-- A phone (no limit) with 2 units in A1 and 1 in A2, and an accessory low in A1 but plenty in A2.
-- Zeta is a second phone, low in A1 with only 1 unit: lowest of all, though it would sort last
-- by kind and name.
insert into products (id, business_id, kind, name, variant, sku, barcode, hsn, gst_rate_bp, price_paise, low_stock_limit) values
  ('00000000-0000-4000-8000-0000000000f1', '00000000-0000-4000-8000-00000000000a', 'phone', 'Nova', '128', 'P-0001', null, '8517', 1800, 1000000, null),
  ('00000000-0000-4000-8000-0000000000f2', '00000000-0000-4000-8000-00000000000a', 'accessory', 'Glass', null, 'A-0001', '8900000000001', '8517', 1800, 20000, 5),
  ('00000000-0000-4000-8000-0000000000f3', '00000000-0000-4000-8000-00000000000a', 'phone', 'Zeta', '64', 'P-0002', null, '8517', 1800, 500000, 2);
insert into product_costs (product_id, business_id, last_cost_paise) values
  ('00000000-0000-4000-8000-0000000000f1', '00000000-0000-4000-8000-00000000000a', 900000),
  ('00000000-0000-4000-8000-0000000000f2', '00000000-0000-4000-8000-00000000000a', 10000);
insert into stock_units (id, business_id, shop_id, product_id, status) values
  ('00000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000f1', 'in_stock'),
  ('00000000-0000-4000-8000-000000000012', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000f1', 'in_stock'),
  ('00000000-0000-4000-8000-000000000013', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-0000000000f1', 'in_stock'),
  ('00000000-0000-4000-8000-000000000014', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000f3', 'in_stock');
insert into unit_imeis (business_id, imei, unit_id, slot) values
  ('00000000-0000-4000-8000-00000000000a', '350000000000001', '00000000-0000-4000-8000-000000000011', 1),
  ('00000000-0000-4000-8000-00000000000a', '350000000000011', '00000000-0000-4000-8000-000000000012', 1),
  ('00000000-0000-4000-8000-00000000000a', '350000000000021', '00000000-0000-4000-8000-000000000013', 1),
  ('00000000-0000-4000-8000-00000000000a', '350000000000031', '00000000-0000-4000-8000-000000000014', 1);
insert into stock_levels (shop_id, product_id, business_id, quantity) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000f2', '00000000-0000-4000-8000-00000000000a', 2),
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-0000000000f2', '00000000-0000-4000-8000-00000000000a', 10);
insert into stock_movements (business_id, shop_id, product_id, change, reason) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000f2', 2, 'opening');

create function pg_temp.act_as(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-8000-0000000000' || p_user, 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.act_as(text) to authenticated;

set local role authenticated;

-- Owner, all shops
select pg_temp.act_as('a1');
select results_eq($$select name, qty from stock_overview() order by kind, name$$,
  $$values ('Nova'::text, 3), ('Zeta'::text, 1), ('Glass'::text, 12)$$,
  'owner sees every product with how many across all shops');
select is((select qty from stock_overview('00000000-0000-4000-8000-000000000001') where name = 'Nova'),
  2, 'a shop view counts only that shop');
select is((select elsewhere from stock_overview('00000000-0000-4000-8000-000000000001') where name = 'Nova'),
  '[{"name": "A2", "qty": 1}]'::jsonb, 'a shop view names the other shops that hold stock');
select is((select low from stock_overview('00000000-0000-4000-8000-000000000001') where name = 'Glass'),
  true, 'an accessory at or below its limit is low');
select is((select low from stock_overview() where name = 'Nova'), false, 'a product with no limit is never low');
select is((select count(*) from stock_overview(null, 'phone')), 2::bigint, 'the kind filter keeps only phones');
select results_eq($$select name from stock_overview('00000000-0000-4000-8000-000000000001', '', '', 'low')$$,
  $$values ('Zeta'::text), ('Glass'::text), ('Nova'::text)$$,
  'low-stock sort puts what needs attention first, most urgent first, across kinds');
select results_eq($$select name from stock_overview('00000000-0000-4000-8000-000000000001')$$,
  $$values ('Nova'::text), ('Zeta'::text), ('Glass'::text)$$,
  'the default sort is unaffected: by kind, then name');
select is((select name from stock_overview(null, '', '350000000000011')), 'Nova', 'a scanned IMEI finds the phone');
select is((select name from stock_overview(null, '', 'A-0001')), 'Glass', 'our own code finds the accessory');
select is((select elsewhere from stock_overview() where name = 'Nova'), '[]'::jsonb,
  'the all-shops view has no other-shop note');

-- Staff: only their own shop
select pg_temp.act_as('a2');
select is((select qty from stock_overview() where name = 'Nova'), 2, 'staff count only their own shop');
select is((select elsewhere from stock_overview('00000000-0000-4000-8000-000000000001') where name = 'Nova'),
  '[]'::jsonb, 'staff never see another shop''s stock');
select is((select low from stock_overview() where name = 'Glass'), true, 'staff still see the low mark');

-- One product in detail
select pg_temp.act_as('a1');
select is(((stock_item('00000000-0000-4000-8000-0000000000f1')::jsonb)->>'costPaise')::bigint, 900000::bigint,
  'the owner sees the last cost');
select is(jsonb_array_length((stock_item('00000000-0000-4000-8000-0000000000f1')::jsonb)->'imeis'), 3,
  'every in-stock handset lists its IMEI');
select is(jsonb_array_length((stock_item('00000000-0000-4000-8000-0000000000f1')::jsonb)->'shops'), 2,
  'the detail breaks stock down by shop');

select pg_temp.act_as('a2');
select is((stock_item('00000000-0000-4000-8000-0000000000f1')::jsonb)->>'costPaise', null,
  'staff never see the cost');
select is(jsonb_array_length((stock_item('00000000-0000-4000-8000-0000000000f1')::jsonb)->'imeis'), 2,
  'staff see only the handsets in their shop');

-- No reaching across businesses
select pg_temp.act_as('b1');
select is((select count(*) from stock_overview()), 0::bigint, 'another business sees none of this stock');
select ok(stock_item('00000000-0000-4000-8000-0000000000f1') is null,
  'another business cannot open this product');

select * from finish();
rollback;
