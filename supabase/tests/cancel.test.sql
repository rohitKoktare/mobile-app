-- Cancel after a later payment: refused when it would leave the customer below zero. Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

insert into auth.users (id, email) values ('00000000-0000-4000-8000-0000000000a1', 'owner@test.invalid');
insert into businesses (id, name) values ('00000000-0000-4000-8000-00000000000a', 'A');
insert into shops (id, business_id, name, invoice_code) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-00000000000a', 'A1', 'A1'),
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-00000000000a', 'A2', 'A2');
insert into staff (business_id, user_id, role, shop_id, name) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a1', 'owner', null, 'Owner');
insert into products (id, business_id, kind, name, sku, gst_rate_bp, price_paise) values
  ('00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-00000000000a', 'accessory', 'Cover', 'A-0001', 1800, 30000);
insert into stock_levels (shop_id, product_id, business_id, quantity) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-00000000000a', 10);

create function pg_temp.act_as() returns void language sql as $$
  select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000a1","role":"authenticated"}', true);
$$;
-- One cover, ₹300: ₹100 cash and ₹200 owed.
create function pg_temp.sell(p_id text) returns jsonb language sql as $$
  select create_sale(jsonb_build_object('id', p_id, 'shopId', '00000000-0000-4000-8000-000000000001', 'kind', 'simple',
    'customer', '{"name":"Asha","phone":"9800000001"}'::jsonb, 'totalPaise', 30000,
    'items', '[{"productId":"00000000-0000-4000-8000-0000000000d2","quantity":1,"unitPricePaise":30000}]'::jsonb,
    'payments', '[{"method":"cash","amountPaise":10000}]'::jsonb));
$$;
create function pg_temp.pay(p_id text, p_amount bigint, p_shop text default '00000000-0000-4000-8000-000000000001') returns jsonb language sql as $$
  select take_payment(jsonb_build_object('id', p_id, 'customerId', (select id from customers limit 1), 'shopId', p_shop,
    'amountPaise', p_amount, 'method', 'cash'));
$$;
create function pg_temp.owes() returns bigint language sql as $$
  select coalesce(sum(amount_paise), 0)::bigint from customer_dues where shop_id = '00000000-0000-4000-8000-000000000001';
$$;
grant execute on function pg_temp.act_as(), pg_temp.sell(text), pg_temp.pay(text, bigint, text), pg_temp.owes() to authenticated;

set local role authenticated;
select pg_temp.act_as();

select pg_temp.sell('00000000-0000-4000-8000-000000000101');
select pg_temp.pay('00000000-0000-4000-8000-000000000201', 5000);
select throws_ok($$select cancel_sale('00000000-0000-4000-8000-000000000101')$$, 'P0001', 'paid_later',
  'part paid since: cancel is refused');
select is(pg_temp.owes(), 15000::bigint, 'nothing changed: still owes ₹150');
select is((select status::text from sales where id = '00000000-0000-4000-8000-000000000101'), 'done', 'the bill stands');

-- A second bill: the payment went against both, and what is left covers this one.
select pg_temp.sell('00000000-0000-4000-8000-000000000102');
select lives_ok($$select cancel_sale('00000000-0000-4000-8000-000000000102')$$,
  'enough still owed: cancel goes ahead');
select is(pg_temp.owes(), 15000::bigint, 'back to ₹150, never below zero');

select pg_temp.pay('00000000-0000-4000-8000-000000000202', 15000);
select throws_ok($$select cancel_sale('00000000-0000-4000-8000-000000000101')$$, 'P0001', 'paid_later',
  'paid in full since: cancel is refused');

-- A bill paid in full at the counter owes nothing, so it can always be cancelled in its month.
select create_sale(jsonb_build_object('id', '00000000-0000-4000-8000-000000000103', 'shopId', '00000000-0000-4000-8000-000000000001',
  'kind', 'simple', 'totalPaise', 30000,
  'items', '[{"productId":"00000000-0000-4000-8000-0000000000d2","quantity":1,"unitPricePaise":30000}]'::jsonb,
  'payments', '[{"method":"cash","amountPaise":30000}]'::jsonb));
select lives_ok($$select cancel_sale('00000000-0000-4000-8000-000000000103')$$, 'paid at the counter: cancel goes ahead');
select is(pg_temp.owes(), 0::bigint, 'still owes nothing');

select * from finish();
rollback;
