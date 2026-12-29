-- Vendors: who is owed, each one's history, and paying a vendor. Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(18);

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
-- Vint owes A1 (a costed bill + an older opening). Wholesale owes A2. A product for the bill's items.
insert into vendors (id, business_id, name, phone) values
  ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-00000000000a', 'Vint', '9820000001'),
  ('00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-00000000000a', 'Wholesale', null);
insert into products (id, business_id, kind, name, sku, gst_rate_bp, price_paise) values
  ('00000000-0000-4000-8000-0000000000f1', '00000000-0000-4000-8000-00000000000a', 'accessory', 'Cover', 'A-0001', 1800, 20000);
insert into purchases (id, business_id, shop_id, vendor_id, kind, bill_number, bill_date, total_paise) values
  ('00000000-0000-4000-8000-000000000301', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000d1', 'vendor_bill', 'B-1', current_date - 3, 500000),
  -- B-2 has no cost yet, so it must not appear in the ledger.
  ('00000000-0000-4000-8000-000000000302', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000d1', 'vendor_bill', 'B-2', current_date - 1, null);
insert into purchase_items (business_id, purchase_id, product_id, quantity, cost_paise, gst_rate_bp) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000301', '00000000-0000-4000-8000-0000000000f1', 5, 100000, 1800);
insert into vendor_dues (business_id, shop_id, vendor_id, kind, amount_paise, purchase_id, made_at) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000d1', 'opening', 200000, null, now() - interval '20 days'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000d1', 'bill', 500000, '00000000-0000-4000-8000-000000000301', now() - interval '3 days'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-0000000000d2', 'opening', 100000, null, now() - interval '5 days');

create function pg_temp.act_as(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-8000-0000000000' || p_user, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.pay(p_changes jsonb default '{}') returns jsonb language sql as $$
  select jsonb_build_object('id', '00000000-0000-4000-8000-000000000201',
    'shopId', '00000000-0000-4000-8000-000000000001', 'vendorId', '00000000-0000-4000-8000-0000000000d1',
    'method', 'cash', 'amountPaise', 300000) || p_changes;
$$;
grant execute on function pg_temp.act_as(text), pg_temp.pay(jsonb) to authenticated;

set local role authenticated;

-- Owner, all shops: everyone, those owed the most first.
select pg_temp.act_as('a1');
select results_eq($$select name, owed_paise from vendors_overview() order by owed_paise desc, name$$,
  $$values ('Vint'::text, 700000::bigint), ('Wholesale'::text, 100000::bigint)$$,
  'owner sees every vendor with what is owed across shops');
select is((select owed_paise from vendors_overview('00000000-0000-4000-8000-000000000002') where name = 'Vint'),
  0::bigint, 'owed is only for the shop in view');
select is((select name from vendors_overview(null, 'whole') limit 1), 'Wholesale', 'search by name narrows the list');
select is((select name from vendors_overview(null, '98200') limit 1), 'Vint', 'search by number finds a vendor');
select ok((select oldest_at from vendors_overview() where name = 'Vint') < now() - interval '19 days',
  'the oldest unpaid date comes from the first due');

-- The ledger
select is((select count(*) from vendor_ledger('00000000-0000-4000-8000-0000000000d1') where kind = 'bill'),
  1::bigint, 'only costed bills show, not the one still waiting for its cost');
select is((select pending_paise from vendor_ledger('00000000-0000-4000-8000-0000000000d1') where reference = 'B-1'),
  500000::bigint, 'the bill shows what is still owed on it');
select is((select title from vendor_ledger('00000000-0000-4000-8000-0000000000d1') where reference = 'B-1'),
  'Cover', 'the bill lists its items');

-- Staff never see vendor money
select pg_temp.act_as('a2');
select is((select count(*) from vendors_overview() where owed_paise > 0), 0::bigint, 'staff see no vendor dues');

-- Paying a vendor (owner only)
select pg_temp.act_as('a1');
select lives_ok($$select pay_vendor(pg_temp.pay())$$, 'the owner can pay a vendor');
select is((select owed_paise from vendors_overview() where name = 'Vint'), 400000::bigint,
  'the balance drops by the payment');
select is((select count(*) from vendor_ledger('00000000-0000-4000-8000-0000000000d1') where kind = 'payment'),
  1::bigint, 'the payment shows in the history');
select is((select amount_paise from vendor_payments where id = '00000000-0000-4000-8000-000000000201'),
  300000::bigint, 'the money-out row is recorded');
select lives_ok($$select pay_vendor(pg_temp.pay())$$, 'the same payment sent twice is accepted');
select is((select count(*) from vendor_payments where id = '00000000-0000-4000-8000-000000000201'), 1::bigint,
  'but it is recorded only once');
select throws_ok($$select pay_vendor(pg_temp.pay('{"amountPaise": 999}'))$$, 'P0001', 'already_saved',
  'the same id with different details is refused');

-- Staff cannot pay, and no reaching across businesses
select pg_temp.act_as('a2');
select throws_ok($$select pay_vendor(pg_temp.pay('{"id":"00000000-0000-4000-8000-000000000202"}'))$$,
  'P0001', 'not_allowed', 'staff cannot pay a vendor');
select pg_temp.act_as('b1');
select throws_ok($$select pay_vendor(pg_temp.pay('{"id":"00000000-0000-4000-8000-000000000203"}'))$$,
  'P0001', 'not_allowed', 'another business cannot pay this vendor');

select * from finish();
rollback;
