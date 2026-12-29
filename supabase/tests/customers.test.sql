-- Customers: who owes, their history, and taking a payment. Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(18);

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000a1', 'owner@test.invalid'),
  ('00000000-0000-4000-8000-0000000000a2', 'staff@test.invalid'),
  ('00000000-0000-4000-8000-0000000000b1', 'other@test.invalid');
insert into businesses (id, name, gstin) values
  ('00000000-0000-4000-8000-00000000000a', 'A', '27AAAAA0000A1Z5'),
  ('00000000-0000-4000-8000-00000000000b', 'B', null);
insert into shops (id, business_id, name, invoice_code) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-00000000000a', 'A1', 'A1'),
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-00000000000a', 'A2', 'A2'),
  ('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-00000000000b', 'B1', 'B1');
insert into staff (business_id, user_id, role, shop_id, name) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a1', 'owner', null, 'Owner'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', 'staff', '00000000-0000-4000-8000-000000000001', 'Staff'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b1', 'owner', null, 'Other');
-- Asha owes shop A1 (bill + opening). Bhim owes A2. Chandra owes nothing.
insert into customers (id, business_id, name, phone) values
  ('00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-00000000000a', 'Asha', '9800000001'),
  ('00000000-0000-4000-8000-0000000000c2', '00000000-0000-4000-8000-00000000000a', 'Bhim', '9800000002'),
  ('00000000-0000-4000-8000-0000000000c3', '00000000-0000-4000-8000-00000000000a', 'Chandra', '9800000003');
insert into customer_dues (business_id, shop_id, customer_id, kind, amount_paise, made_at) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000c1', 'opening', 500000, now() - interval '20 days'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000c1', 'bill', 300000, now() - interval '2 days'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-0000000000c2', 'opening', 100000, now() - interval '5 days');

create function pg_temp.act_as(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-8000-0000000000' || p_user, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.pay(p_changes jsonb default '{}') returns jsonb language sql as $$
  select jsonb_build_object('id', '00000000-0000-4000-8000-000000000201',
    'shopId', '00000000-0000-4000-8000-000000000001', 'customerId', '00000000-0000-4000-8000-0000000000c1',
    'method', 'cash', 'amountPaise', 200000) || p_changes;
$$;
grant execute on function pg_temp.act_as(text), pg_temp.pay(jsonb) to authenticated;

set local role authenticated;

-- Owner, all shops: everyone, those who owe first.
select pg_temp.act_as('a1');
select results_eq($$select name, owed_paise from customers_overview() order by owed_paise desc, name$$,
  $$values ('Asha', 800000::bigint), ('Bhim', 100000::bigint), ('Chandra', 0::bigint)$$,
  'owner sees every customer with what each owes across shops');
select is((select owed_paise from customers_overview('00000000-0000-4000-8000-000000000002') where name = 'Asha'),
  0::bigint, 'owed is only for the shop in view');
select is((select name from customers_overview(null, '98000000') limit 1), 'Asha', 'search by number finds a customer');
select is((select count(*) from customers_overview(null, 'ash')), 1::bigint, 'search by name narrows the list');
select ok((select oldest_at from customers_overview() where name = 'Asha') < now() - interval '19 days',
  'oldest unpaid date comes from the first due');

-- Staff: only their own shop.
select pg_temp.act_as('a2');
select is((select owed_paise from customers_overview() where name = 'Asha'), 800000::bigint, 'staff see their shop balance');
select is((select count(*) from customers_overview() where name = 'Bhim' and owed_paise > 0), 0::bigint,
  'staff do not see another shop''s dues');

-- The ledger
select pg_temp.act_as('a1');
select is((select count(*) from customer_ledger('00000000-0000-4000-8000-0000000000c1')), 0::bigint,
  'a customer with only opening dues has no bills or payments yet');

-- Taking a payment
select pg_temp.act_as('a2');
select lives_ok($$select take_payment(pg_temp.pay())$$, 'staff can take a payment in their shop');
select is((select owed_paise from customers_overview() where name = 'Asha'), 600000::bigint,
  'the balance drops by the payment');
select is((select count(*) from customer_ledger('00000000-0000-4000-8000-0000000000c1') where kind = 'payment'),
  1::bigint, 'the payment shows in the history');
select is((select amount_paise from payments where id = '00000000-0000-4000-8000-000000000201'), 200000::bigint,
  'the money-in row is recorded');

-- Saving the same payment again does nothing new.
select lives_ok($$select take_payment(pg_temp.pay())$$, 'the same payment sent twice is accepted');
select is((select count(*) from payments where id = '00000000-0000-4000-8000-000000000201'), 1::bigint,
  'but it is recorded only once');
select throws_ok($$select take_payment(pg_temp.pay('{"amountPaise": 999}'))$$, 'P0001', 'already_saved',
  'the same id with different details is refused');
select throws_ok($$select take_payment(pg_temp.pay('{"id":"00000000-0000-4000-8000-000000000202","amountPaise":0}'))$$,
  'P0001', 'bad_price', 'a zero payment is refused');

-- No reaching across businesses.
select pg_temp.act_as('b1');
select is((select count(*) from customers_overview()), 0::bigint, 'another business sees none of these customers');
select throws_ok($$select take_payment(pg_temp.pay('{"id":"00000000-0000-4000-8000-000000000203"}'))$$,
  'P0001', 'not_allowed', 'another business cannot pay towards this customer');

select * from finish();
rollback;
