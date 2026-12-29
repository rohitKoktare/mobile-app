-- Saving stock: all or nothing, once only, and no cost for staff. Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(43);

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000a1', 'owner@test.invalid'),
  ('00000000-0000-4000-8000-0000000000a2', 'staff@test.invalid'),
  ('00000000-0000-4000-8000-0000000000b1', 'other@test.invalid');
insert into businesses (id, name) values
  ('00000000-0000-4000-8000-00000000000a', 'A'), ('00000000-0000-4000-8000-00000000000b', 'B');
insert into shops (id, business_id, name, invoice_code) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-00000000000a', 'A1', 'A1'),
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-00000000000a', 'A2', 'A2'),
  ('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-00000000000b', 'B1', 'B1');
insert into staff (business_id, user_id, role, shop_id, name) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a1', 'owner', null, 'Owner'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', 'staff', '00000000-0000-4000-8000-000000000001', 'Staff'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b1', 'owner', null, 'Other');

create function pg_temp.act_as(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-8000-0000000000' || p_user, 'role', 'authenticated')::text, true);
$$;
-- The bill in the approved design: 2 phones at 11,500 and 10 covers at 90, GST 18%, 10,000 paid
create function pg_temp.bill(p_changes jsonb default '{}') returns jsonb language sql as $$
  select jsonb_build_object(
    'id', '00000000-0000-4000-8000-000000000101', 'shopId', '00000000-0000-4000-8000-000000000001',
    'kind', 'vendor_bill', 'newVendor', jsonb_build_object('name', 'Sample Distributors'),
    'billNumber', 'SD-1042', 'billDate', '2026-12-28', 'withGst', true,
    'paidPaise', 1000000, 'method', 'upi', 'totalPaise', 2820200,
    'items', jsonb_build_array(
      jsonb_build_object('productId', '00000000-0000-4000-8000-0000000000d1', 'costPaise', 1150000,
        'newProduct', jsonb_build_object('kind', 'phone', 'name', 'Nova 5G', 'variant', '8/128 GB, Black', 'hsn', '8517', 'gstRateBp', 1800, 'pricePaise', 1589900),
        'imeis', '[["350000000000011","350000000000012"],["350000000000013"]]'::jsonb),
      jsonb_build_object('productId', '00000000-0000-4000-8000-0000000000d2', 'costPaise', 9000, 'quantity', 10,
        'newProduct', jsonb_build_object('kind', 'accessory', 'name', 'Silicone cover', 'gstRateBp', 1800, 'pricePaise', 29900, 'lowStockLimit', 5))
    )) || p_changes;
$$;

grant execute on function pg_temp.act_as(text), pg_temp.bill(jsonb) to authenticated;

-- Refused, and nothing is left behind
set local role authenticated;
select pg_temp.act_as('a1');
select throws_ok($$select add_stock(pg_temp.bill('{"totalPaise": 2820100}'))$$, 'P0001', 'total_changed', 'a different total is refused');
select throws_ok($$select add_stock(pg_temp.bill('{"paidPaise": 2820201}'))$$, 'P0001', 'paid_too_much', 'paying more than the bill is refused');
select throws_ok($$select add_stock(pg_temp.bill('{"items": []}'))$$, 'P0001', 'no_items', 'an empty bill is refused');
select throws_ok($$select add_stock(pg_temp.bill('{"newVendor": {"name": " "}}'))$$, 'P0001', 'no_vendor', 'a vendor is needed');
select throws_ok($$select add_stock(pg_temp.bill('{"billDate": "2099-01-01"}'))$$, 'P0001', 'date_in_future', 'a future bill date is refused');
select throws_ok($$select add_stock(pg_temp.bill('{"shopId": "00000000-0000-4000-8000-000000000003"}'))$$, 'P0001', 'not_allowed', 'another business''s shop is refused');
select throws_ok($$select add_stock(pg_temp.bill('{"photoPath": "00000000-0000-4000-8000-00000000000b/x.jpg"}'))$$, 'P0001', 'not_allowed', 'another business''s photo is refused');
select throws_ok($$select add_stock(jsonb_set(pg_temp.bill(), '{items,0,imeis}', '[["350000000000011","350000000000011"]]'))$$, 'P0001', 'imei_used', 'the same IMEI twice in one bill is refused');
select is_empty('select 1 from products', 'nothing is saved after a refusal: products');
select is_empty('select 1 from vendors', 'nothing is saved after a refusal: vendors');

-- Saved
select is(add_stock(pg_temp.bill()), '{"pieces": 12, "labels": 10, "costMissing": false}'::jsonb, 'the bill is saved');
select results_eq('select total_paise, tax_paise from purchases', $$values (2820200::bigint, 430200::bigint)$$, 'total and GST match the design');
select is((select sum(amount_paise) from vendor_dues), 1820200::numeric, 'what is left to pay is owed to the vendor');
select results_eq('select method::text, amount_paise from vendor_payments', $$values ('upi', 1000000::bigint)$$, 'the payment is recorded');
select results_eq('select product_id::text, quantity from shop_stock order by 1',
  $$values ('00000000-0000-4000-8000-0000000000d1', 2), ('00000000-0000-4000-8000-0000000000d2', 10)$$, 'stock went up');
select is((select count(*) from unit_imeis), 3::bigint, 'dual and single SIM phones are both saved');
select is((select sum(change) from stock_movements where reason = 'purchase'), 12::bigint, 'each change is logged');
select results_eq('select sku from products order by 1', array['A-0001', 'P-0001'], 'new products get codes');
select results_eq('select last_cost_paise from product_costs order by 1', $$values (9000::bigint), (1150000::bigint)$$, 'latest cost is kept');

-- Again
select is(add_stock(pg_temp.bill())->>'pieces', '12', 'sending it twice answers the same');
select is((select count(*) from purchases), 1::bigint, 'sending it twice saves it once');
select throws_ok($$select add_stock(pg_temp.bill('{"billNumber": "SD-9"}'))$$, 'P0001', 'already_saved', 'a changed entry with the same id is not dropped silently');
select throws_ok($$select add_stock(pg_temp.bill('{"id": "00000000-0000-4000-8000-000000000102"}'))$$, 'P0001', 'vendor_exists', 'a vendor name is used once');
select throws_ok($$select add_stock(pg_temp.bill(jsonb_build_object('id', '00000000-0000-4000-8000-000000000102', 'vendorId', (select id from vendors))))$$,
  'P0001', 'bill_used', 'a bill number is used once per vendor');
select throws_ok($$select add_stock(pg_temp.bill(jsonb_build_object('id', '00000000-0000-4000-8000-000000000102', 'vendorId', (select id from vendors), 'billNumber', 'SD-2',
  'items', '[{"productId": "00000000-0000-4000-8000-0000000000d1", "imeis": [["350000000000012"]]}]'::jsonb)))$$, 'P0001', 'imei_used', 'an IMEI already in stock is refused');

-- Staff
select pg_temp.act_as('a2');
create temporary table entry as select jsonb_build_object('id', '00000000-0000-4000-8000-000000000103',
  'shopId', '00000000-0000-4000-8000-000000000001', 'kind', 'vendor_bill', 'vendorId', (select id from vendors), 'billNumber', 'SD-3', 'billDate', '2026-12-28',
  'items', '[{"productId": "00000000-0000-4000-8000-0000000000d2", "quantity": 5}, {"productId": "00000000-0000-4000-8000-0000000000d3", "quantity": 3, "newProduct": {"kind": "accessory", "name": "Charger", "barcode": "8901234567894", "gstRateBp": 1800, "pricePaise": 99900}}]'::jsonb) as e;
select throws_ok($$select add_stock(jsonb_set(e, '{items,0,costPaise}', '100')) from entry$$, 'P0001', 'not_allowed', 'staff cannot enter a cost');
select throws_ok($$select add_stock(e || '{"paidPaise": 100, "method": "cash"}') from entry$$, 'P0001', 'not_allowed', 'staff cannot pay a vendor');
select throws_ok($$select add_stock(e || '{"shopId": "00000000-0000-4000-8000-000000000002"}') from entry$$, 'P0001', 'not_allowed', 'staff cannot add to another shop');
select is((select add_stock(e) from entry), '{"pieces": 8, "labels": 5, "costMissing": true}'::jsonb, 'staff can add stock, and a maker''s barcode needs no label');
select is((select quantity from shop_stock where product_id = '00000000-0000-4000-8000-0000000000d2'), 15, 'staff: stock is there straight away');
select is_empty('select 1 from purchase_items', 'staff: still no cost');
select is_empty('select 1 from vendor_payments', 'staff: no vendor payments');
select throws_ok($$select enter_purchase_cost('{"purchaseId": "00000000-0000-4000-8000-000000000103"}')$$, 'P0001', 'not_allowed', 'staff cannot fill in the cost');
select is((select array_agg(name) from find_products('8901234567894')), array['Charger'], 'a scanned barcode finds the product');
select is((select array_agg(name) from find_products('black nova')), array['Nova 5G'], 'typed words find the product in any order');
select is((select array_agg(name) from find_products('a-0001')), array['Silicone cover'], 'our own code finds the product');

-- The owner fills in the cost
select pg_temp.act_as('a1');
select is((home_summary()->>'costsWaiting')::int, 1, 'owner: one bill is waiting for its cost');
select throws_ok($$select enter_purchase_cost('{"purchaseId": "00000000-0000-4000-8000-000000000103", "costs": [], "totalPaise": 0}')$$, 'P0001', 'cost_missing', 'every item needs a cost');
select lives_ok($$select enter_purchase_cost('{"purchaseId": "00000000-0000-4000-8000-000000000103", "withGst": false, "totalPaise": 195000, "paidPaise": 195000, "method": "bank",
  "costs": [{"productId": "00000000-0000-4000-8000-0000000000d2", "costPaise": 9000}, {"productId": "00000000-0000-4000-8000-0000000000d3", "costPaise": 50000}]}')$$, 'owner fills in the cost');
select is((select sum(amount_paise) from vendor_dues), 1820200::numeric, 'a bill paid in full adds nothing to the dues');
select throws_ok($$select enter_purchase_cost('{"purchaseId": "00000000-0000-4000-8000-000000000103"}')$$, 'P0001', 'cost_already_entered', 'the cost is entered once');

-- Stock already in the shop: no vendor, cost can wait
select is(add_stock('{"id": "00000000-0000-4000-8000-000000000104", "shopId": "00000000-0000-4000-8000-000000000002", "kind": "opening",
  "items": [{"productId": "00000000-0000-4000-8000-0000000000d2", "quantity": 7}]}')->>'labels', '7', 'opening stock needs no vendor');

select pg_temp.act_as('b1');
select throws_ok($$select add_stock('{"id": "00000000-0000-4000-8000-000000000105", "shopId": "00000000-0000-4000-8000-000000000003", "kind": "opening",
  "items": [{"productId": "00000000-0000-4000-8000-0000000000d2", "quantity": 7}]}')$$, 'P0001', 'product_missing', 'another business''s product is refused');

select * from finish();
rollback;
