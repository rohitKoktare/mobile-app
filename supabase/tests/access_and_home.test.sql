-- Who can see what, and whether the Home totals are right. Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(30);

-- Two businesses. The first has two shops, an owner, one staff member per shop and one who has left.
insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000a1', 'owner@test.invalid'),
  ('00000000-0000-4000-8000-0000000000a2', 'staff1@test.invalid'),
  ('00000000-0000-4000-8000-0000000000a3', 'left@test.invalid'),
  ('00000000-0000-4000-8000-0000000000b1', 'other@test.invalid');
insert into businesses (id, name) values
  ('00000000-0000-4000-8000-00000000000a', 'A'), ('00000000-0000-4000-8000-00000000000b', 'B');
insert into shops (id, business_id, name, invoice_code) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-00000000000a', 'A1', 'A1'),
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-00000000000a', 'A2', 'A2'),
  ('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-00000000000b', 'B1', 'B1');
insert into staff (business_id, user_id, role, shop_id, name, active) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a1', 'owner', null, 'Owner', true),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', 'staff', '00000000-0000-4000-8000-000000000001', 'Staff', true),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a3', 'staff', '00000000-0000-4000-8000-000000000001', 'Left', false),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b1', 'owner', null, 'Other', true);
insert into products (id, business_id, kind, name, sku, gst_rate_bp, price_paise, low_stock_limit) values
  ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-00000000000a', 'accessory', 'Cable', 'C', 1800, 10000, 5),
  ('00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-00000000000a', 'phone', 'Phone', 'P', 1800, 1000000, 1);
insert into product_costs values
  ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-00000000000a', 5000);
insert into stock_levels (shop_id, product_id, business_id, quantity) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-00000000000a', 5),
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-00000000000a', 50);
insert into stock_units (id, business_id, shop_id, product_id, status) values
  ('00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000d2', 'in_stock'),
  ('00000000-0000-4000-8000-0000000000e2', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000d2', 'in_stock'),
  ('00000000-0000-4000-8000-0000000000e3', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000d2', 'sold');
insert into unit_imeis values
  ('00000000-0000-4000-8000-00000000000a', '350000000000001', '00000000-0000-4000-8000-0000000000e1', 1),
  ('00000000-0000-4000-8000-00000000000a', '350000000000002', '00000000-0000-4000-8000-0000000000e1', 2);
insert into customers (id, business_id, name) values
  ('00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-00000000000a', 'Ask'),
  ('00000000-0000-4000-8000-0000000000c2', '00000000-0000-4000-8000-00000000000a', 'Settled');
insert into vendors (id, business_id, name) values
  ('00000000-0000-4000-8000-0000000000f1', '00000000-0000-4000-8000-00000000000a', 'V');
insert into purchases (id, business_id, shop_id, vendor_id, bill_date, total_paise) values
  ('00000000-0000-4000-8000-0000000000f2', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000f1', current_date, 70000);
insert into vendor_dues (business_id, shop_id, vendor_id, kind, amount_paise) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000f1', 'bill', 70000);

-- Shop A1: one bill today, one yesterday, one cancelled today. Shop A2: one bill today.
insert into sales (id, business_id, shop_id, customer_id, invoice_number, financial_year, sequence, status, cancelled_at, sold_at, taxable_paise, total_paise) values
  ('00000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000c1', 'A1-1', '2026-27', 1, 'done', null, now(), 100000, 100000),
  ('00000000-0000-4000-8000-000000000012', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', null, 'A1-2', '2026-27', 2, 'done', null, now() - interval '25 hours', 500000, 500000),
  ('00000000-0000-4000-8000-000000000013', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', null, 'A1-3', '2026-27', 3, 'cancelled', now(), now(), 900000, 900000),
  ('00000000-0000-4000-8000-000000000014', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000002', null, 'A2-1', '2026-27', 1, 'done', null, now(), 30000, 30000);
insert into sale_items (business_id, sale_id, product_id, description, quantity, unit_price_paise, gst_rate_bp, taxable_paise, tax_paise, total_paise) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-0000000000d1', 'Cable', 1, 100000, 0, 100000, 0, 100000);
insert into payments (business_id, shop_id, sale_id, method, amount_paise) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000011', 'cash', 40000),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000011', 'upi', 25000),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000011', 'card', 5000),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000014', 'cash', 30000);
insert into customer_dues (business_id, shop_id, customer_id, kind, amount_paise) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000c1', 'bill', 30000),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000c2', 'opening', 9000),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000c2', 'payment', -9000);

-- Rules that hold for everyone
select throws_ok($$insert into unit_imeis values ('00000000-0000-4000-8000-00000000000a', '350000000000002', '00000000-0000-4000-8000-0000000000e2', 1)$$,
  '23505', null, 'an IMEI cannot be used twice, even in the other SIM slot');
select throws_ok($$insert into stock_levels (shop_id, product_id, business_id) values ('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-00000000000a')$$,
  '23503', null, 'one business cannot put stock in another business''s shop');
select throws_ok($$delete from sales$$, 'P0001', null, 'bills cannot be deleted');
select throws_ok($$update stock_levels set quantity = -1$$, '23514', null, 'stock cannot go below zero');

-- Not signed in
set local role anon;
select throws_ok('select * from customers', '42501', null, 'signed out: no customers');
select throws_ok('select home_summary()', '42501', null, 'signed out: no Home numbers');
reset role;

-- Staff of shop A1
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000a2","role":"authenticated"}', true);
select results_eq('select name from shops', array['A1'], 'staff: only their own shop');
select is_empty('select 1 from product_costs', 'staff: no cost');
select is_empty('select 1 from purchases', 'staff: no vendor bills');
select is_empty('select 1 from vendor_dues', 'staff: no vendor dues');
select is((select count(*) from products where business_id = '00000000-0000-4000-8000-00000000000a'), 2::bigint, 'staff: products are visible');
select is((select count(*) from sales), 3::bigint, 'staff: only their own shop''s bills');
select is((select count(*) from sale_items), 1::bigint, 'staff: items on their own bills');
select is((select count(*) from payments), 3::bigint, 'staff: only their own shop''s payments');
select throws_ok('select * from invoice_counters', '42501', null, 'staff: no invoice counters');
select throws_ok('update products set price_paise = 1', '42501', null, 'staff: cannot change a price directly');
select throws_ok($$insert into payments (business_id, shop_id, sale_id, method, amount_paise) values ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000011', 'cash', 1)$$,
  '42501', null, 'staff: cannot add a payment directly');
select throws_ok('update staff set role = ''owner''', '42501', null, 'staff: cannot make themselves an owner');
select is(home_summary('00000000-0000-4000-8000-000000000001')::jsonb,
  '{"soldPaise":100000,"bills":1,"cashPaise":40000,"upiCardPaise":30000,"pendingPaise":30000,"returnsPaise":0,"returns":0,"customersOwePaise":30000,"customersOwing":1,"vendorsOwedPaise":null,"vendorsOwed":null,"lowStock":1,"costsWaiting":null}'::jsonb,
  'staff: Home numbers, without vendor amounts');
select is((home_summary()->>'soldPaise')::bigint, 100000::bigint, 'staff: asking for all shops still gives only their own');
select is((home_summary('00000000-0000-4000-8000-000000000002')->>'soldPaise')::bigint, 0::bigint, 'staff: another shop''s Home is empty');

-- Owner
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000a1","role":"authenticated"}', true);
select is((select count(*) from shops), 2::bigint, 'owner: every shop in the business, no others');
select is((select count(*) from product_costs), 1::bigint, 'owner: sees cost');
select is((home_summary()->>'soldPaise')::bigint, 130000::bigint, 'owner: all shops together');
select is((home_summary('00000000-0000-4000-8000-000000000001')->>'vendorsOwedPaise')::bigint, 70000::bigint, 'owner: sees what is owed to vendors');
select is((select quantity from shop_stock where product_id = '00000000-0000-4000-8000-0000000000d2'), 2, 'phones in stock leave out sold ones');

-- Another business
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000b1","role":"authenticated"}', true);
select is_empty($$select 1 from customers where business_id = '00000000-0000-4000-8000-00000000000a'$$, 'other business: no customers');
select is_empty($$select 1 from sales$$, 'other business: no bills');

-- Someone who has left
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000a3","role":"authenticated"}', true);
select is_empty('select 1 from customers', 'left the shop: no customers');
select is_empty('select 1 from shops', 'left the shop: no shops');

select * from finish();
rollback;
