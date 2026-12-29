-- Selling and cancelling: all or nothing, once only, right numbers. Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(41);

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000a1', 'owner@test.invalid'),
  ('00000000-0000-4000-8000-0000000000a2', 'staff@test.invalid'),
  ('00000000-0000-4000-8000-0000000000b1', 'other@test.invalid');
insert into businesses (id, name, gstin) values
  ('00000000-0000-4000-8000-00000000000a', 'A', '27AAAAA0000A1Z5'), ('00000000-0000-4000-8000-00000000000b', 'B', null);
insert into shops (id, business_id, name, invoice_code) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-00000000000a', 'A1', 'ABCD'),
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-00000000000a', 'A2', 'A2'),
  ('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-00000000000b', 'B1', 'B1');
insert into staff (business_id, user_id, role, shop_id, name) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a1', 'owner', null, 'Owner'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', 'staff', '00000000-0000-4000-8000-000000000001', 'Staff'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b1', 'owner', null, 'Other');
insert into products (id, business_id, kind, name, sku, barcode, gst_rate_bp, price_paise) values
  ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-00000000000a', 'phone', 'Nova', 'P-0001', null, 1800, 1499900),
  ('00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-00000000000a', 'accessory', 'Cover', 'A-0001', null, 1800, 29900),
  ('00000000-0000-4000-8000-0000000000d3', '00000000-0000-4000-8000-00000000000a', 'accessory', 'Charger', 'A-0002', '8901234567894', 1800, 59900);
insert into stock_levels (shop_id, product_id, business_id, quantity) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-00000000000a', 3),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000d3', '00000000-0000-4000-8000-00000000000a', 5);
insert into stock_units (id, business_id, shop_id, product_id) values
  ('00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000d1'),
  ('00000000-0000-4000-8000-0000000000e2', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-0000000000d1');
insert into unit_imeis values
  ('00000000-0000-4000-8000-00000000000a', '350000000000001', '00000000-0000-4000-8000-0000000000e1', 1),
  ('00000000-0000-4000-8000-00000000000a', '350000000000002', '00000000-0000-4000-8000-0000000000e1', 2),
  ('00000000-0000-4000-8000-00000000000a', '350000000000003', '00000000-0000-4000-8000-0000000000e2', 1);

create function pg_temp.act_as(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-8000-0000000000' || p_user, 'role', 'authenticated')::text, true);
$$;
-- The bill in the approved design: phone, cover and charger. 5,000 cash, 8,897 UPI, 2,000 pending.
create function pg_temp.bill(p_changes jsonb default '{}') returns jsonb language sql as $$
  select jsonb_build_object(
    'id', '00000000-0000-4000-8000-000000000101', 'shopId', '00000000-0000-4000-8000-000000000001', 'kind', 'simple',
    'customer', jsonb_build_object('name', 'Asha', 'phone', '9800000001'), 'totalPaise', 1589700,
    'items', '[{"productId":"00000000-0000-4000-8000-0000000000d1","unitId":"00000000-0000-4000-8000-0000000000e1","quantity":1,"unitPricePaise":1499900},
      {"productId":"00000000-0000-4000-8000-0000000000d2","quantity":1,"unitPricePaise":29900},
      {"productId":"00000000-0000-4000-8000-0000000000d3","quantity":1,"unitPricePaise":59900}]'::jsonb,
    'payments', '[{"method":"cash","amountPaise":500000},{"method":"upi","amountPaise":889700}]'::jsonb) || p_changes;
$$;
grant execute on function pg_temp.act_as(text), pg_temp.bill(jsonb) to authenticated;

set local role authenticated;
select pg_temp.act_as('a2');

select results_eq($$select name, imei, status from find_for_sale('00000000-0000-4000-8000-000000000001', '350000000000002')$$,
  $$values ('Nova', '350000000000002', 'ok')$$, 'either IMEI finds the phone');
select results_eq($$select name, in_stock, status from find_for_sale('00000000-0000-4000-8000-000000000001', '8901234567894')$$,
  $$values ('Charger', 5, 'ok')$$, 'a barcode finds the accessory and how many are here');
select is((select count(*) from find_for_sale('00000000-0000-4000-8000-000000000001', 'nova')), 1::bigint, 'phones are listed only for this shop');

select throws_ok($$select create_sale(pg_temp.bill('{"totalPaise": 1}'))$$, 'P0001', 'total_changed', 'a different total is refused');
select throws_ok($$select create_sale(pg_temp.bill('{"customer": null}'))$$, 'P0001', 'customer_needed', 'money owed needs a customer');
select throws_ok($$select create_sale(pg_temp.bill('{"customer": {"phone": "9800000001"}}'))$$, 'P0001', 'customer_name', 'a new customer needs a name');
select throws_ok($$select create_sale(pg_temp.bill('{"payments": [{"method": "cash", "amountPaise": 1589701}]}'))$$, 'P0001', 'paid_too_much', 'paying more than the bill is refused');
select throws_ok($$select create_sale(pg_temp.bill('{"shopId": "00000000-0000-4000-8000-000000000002"}'))$$, 'P0001', 'not_allowed', 'staff cannot sell from another shop');
select throws_ok($$select create_sale(jsonb_set(pg_temp.bill('{"totalPaise": 1679400}'), '{items,1,quantity}', '4'))$$, 'P0001', 'not_enough_stock', 'selling more than there is');
select throws_ok($$select create_sale(jsonb_set(pg_temp.bill(), '{items,0,unitId}', '"00000000-0000-4000-8000-0000000000e2"'))$$, 'P0001', 'not_in_stock', 'a phone from another shop is refused');
select is_empty('select 1 from sales', 'nothing is saved after a refusal: bills');
select is_empty('select 1 from customers', 'nothing is saved after a refusal: customers');

select is(create_sale(pg_temp.bill())->>'totalPaise', '1589700', 'staff can sell');
select results_eq('select invoice_number like ''ABCD/__-__/0001'', length(invoice_number) <= 16 from sales', $$values (true, true)$$, 'the first number, within 16 characters');
select results_eq('select taxable_paise, cgst_paise, sgst_paise, total_paise from sales',
  $$values (1347202::bigint, 121249::bigint, 121249::bigint, 1589700::bigint)$$, 'GST is inside the price, CGST equals SGST');
select results_eq('select method::text, amount_paise from payments order by 1', $$values ('cash', 500000::bigint), ('upi', 889700::bigint)$$, 'payments are recorded');
select results_eq('select kind::text, amount_paise from customer_dues', $$values ('bill', 200000::bigint)$$, 'what is left is owed');
select is((select status::text from stock_units where id = '00000000-0000-4000-8000-0000000000e1'), 'sold', 'the phone is sold');
select results_eq('select quantity from stock_levels order by product_id', $$values (2), (4)$$, 'accessory stock went down');
select is((select sum(change) from stock_movements), -3::bigint, 'each change is logged');
select results_eq('select line_no::integer, imei, list_price_paise from sale_items order by line_no limit 1', $$values (1, '350000000000001', 1499900::bigint)$$, 'the line keeps its IMEI and usual price');

select is(create_sale(pg_temp.bill())->>'totalPaise', '1589700', 'sending it twice answers the same');
select is((select count(*) from sales), 1::bigint, 'and saves it once');
select throws_ok($$select create_sale(pg_temp.bill('{"kind": "gst"}'))$$, 'P0001', 'already_saved', 'a changed bill with the same id is not dropped silently');
select throws_ok($$select create_sale(pg_temp.bill('{"id": "00000000-0000-4000-8000-000000000102"}'))$$, 'P0001', 'not_in_stock', 'the same IMEI cannot be sold twice');
select is((select status from find_for_sale('00000000-0000-4000-8000-000000000001', '350000000000001')), 'sold', 'a scan says it is sold');

-- Fully paid, discounted, no customer
select lives_ok($$select create_sale('{"id":"00000000-0000-4000-8000-000000000103","shopId":"00000000-0000-4000-8000-000000000001","totalPaise":25000,
  "items":[{"productId":"00000000-0000-4000-8000-0000000000d2","quantity":1,"unitPricePaise":25000}],"payments":[{"method":"card","amountPaise":25000}]}')$$, 'a walk-in paying in full needs no name');
select is((select sequence from sales where id = '00000000-0000-4000-8000-000000000103'), 2, 'numbers run in sequence');

-- A GST invoice, fully paid, with no customer at all: a GST invoice does not need a mobile number.
select lives_ok($$select create_sale('{"id":"00000000-0000-4000-8000-000000000109","shopId":"00000000-0000-4000-8000-000000000001","kind":"gst","totalPaise":29900,
  "items":[{"productId":"00000000-0000-4000-8000-0000000000d2","quantity":1,"unitPricePaise":29900}],"payments":[{"method":"upi","amountPaise":29900}]}')$$,
  'a fully paid GST invoice needs no customer');
select is((select customer_id from sales where id = '00000000-0000-4000-8000-000000000109'), null, 'and none is created');

select pg_temp.act_as('a1');
select lives_ok($$select create_sale('{"id":"00000000-0000-4000-8000-000000000104","shopId":"00000000-0000-4000-8000-000000000002","kind":"gst","totalPaise":1499900,
  "customer":{"phone":"9800000001","gstin":"27BBBBB0000B1Z5"},"items":[{"productId":"00000000-0000-4000-8000-0000000000d1","unitId":"00000000-0000-4000-8000-0000000000e2","quantity":1,"unitPricePaise":1499900}],
  "payments":[{"method":"upi","amountPaise":1499900}]}')$$, 'GST invoice to a known customer');
select results_eq('select sequence, buyer_gstin from sales where kind = ''gst'' and shop_id = ''00000000-0000-4000-8000-000000000002''',
  $$values (1, '27BBBBB0000B1Z5')$$, 'each shop has its own numbers');
select is((select count(*) from customers), 1::bigint, 'the same mobile is the same customer');

select pg_temp.act_as('a2');
select throws_ok($$select cancel_sale('00000000-0000-4000-8000-000000000101')$$, 'P0001', 'not_allowed', 'staff cannot cancel');
select pg_temp.act_as('a1');
select lives_ok($$select cancel_sale('00000000-0000-4000-8000-000000000101', 'wrong item')$$, 'the owner cancels');
select is((select status::text from stock_units where id = '00000000-0000-4000-8000-0000000000e1'), 'in_stock', 'the phone is back');
select is((select sum(amount_paise) from customer_dues), 0::numeric, 'the due is reversed');
select is((select sum(amount_paise) from payments where sale_id = '00000000-0000-4000-8000-000000000101'), 0::numeric, 'the money is marked returned');
select lives_ok($$select cancel_sale('00000000-0000-4000-8000-000000000101')$$, 'cancelling again does nothing');
select is((select quantity from stock_levels where product_id = '00000000-0000-4000-8000-0000000000d3'), 5, 'stock is returned only once');

select pg_temp.act_as('b1');
select throws_ok($$select cancel_sale('00000000-0000-4000-8000-000000000103')$$, 'P0001', 'not_allowed', 'another business cannot cancel');

select * from finish();
rollback;
