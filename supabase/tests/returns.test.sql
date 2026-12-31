-- Returns and credit notes: rules, money, GST, stock, numbers, cancel, access and reads. Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(88);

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
  ('00000000-0000-4000-8000-0000000000d3', '00000000-0000-4000-8000-00000000000a', 'accessory', 'Charger', 'A-0002', null, 1800, 59900);
insert into stock_levels (shop_id, product_id, business_id, quantity) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-00000000000a', 10),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000d3', '00000000-0000-4000-8000-00000000000a', 10),
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-0000000000d3', '00000000-0000-4000-8000-00000000000a', 3);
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
create function pg_temp.uid(p_tail text) returns uuid language sql as $$
  select ('00000000-0000-4000-8000-000000000' || p_tail)::uuid;
$$;
create function pg_temp.sale(p_id text, p_shop text, p_items jsonb, p_total bigint, p_payments jsonb, p_customer jsonb default null)
returns jsonb language sql as $$
  select jsonb_strip_nulls(jsonb_build_object('id', pg_temp.uid(p_id), 'shopId', pg_temp.uid(p_shop), 'kind', 'simple',
    'customer', p_customer, 'totalPaise', p_total, 'items', p_items, 'payments', p_payments));
$$;
create function pg_temp.ret(p_id text, p_sale text, p_items jsonb, p_total bigint, p_refund bigint,
  p_method text default null, p_reason text default 'faulty') returns jsonb language sql as $$
  select jsonb_build_object('id', pg_temp.uid(p_id), 'saleId', pg_temp.uid(p_sale), 'reason', p_reason, 'items', p_items,
    'totalPaise', p_total, 'refundPaise', p_refund, 'refundMethod', p_method);
$$;
grant execute on function pg_temp.act_as(text), pg_temp.uid(text), pg_temp.sale(text, text, jsonb, bigint, jsonb, jsonb),
  pg_temp.ret(text, text, jsonb, bigint, bigint, text, text) to authenticated;

set local role authenticated;
select pg_temp.act_as('a2');
-- 101: the phone, 3 covers at an edited 250 and a charger; 5,000 cash, 9,348 UPI, 2,000 owed by Asha.
select lives_ok($$select create_sale(pg_temp.sale('101', '001',
  '[{"productId":"00000000-0000-4000-8000-0000000000d1","unitId":"00000000-0000-4000-8000-0000000000e1","quantity":1,"unitPricePaise":1499900},
    {"productId":"00000000-0000-4000-8000-0000000000d2","quantity":3,"unitPricePaise":25000},
    {"productId":"00000000-0000-4000-8000-0000000000d3","quantity":1,"unitPricePaise":59900}]', 1634800,
  '[{"method":"cash","amountPaise":500000},{"method":"upi","amountPaise":934800}]', '{"name":"Asha","phone":"9800000001"}'))$$, 'bill 101');
select lives_ok($$select create_sale(pg_temp.sale('102', '001', '[{"productId":"00000000-0000-4000-8000-0000000000d3","quantity":1,"unitPricePaise":59900}]',
  59900, '[{"method":"cash","amountPaise":59900}]'))$$, 'bill 102, a walk-in');
select lives_ok($$select create_sale(pg_temp.sale('104', '001', '[{"productId":"00000000-0000-4000-8000-0000000000d3","quantity":1,"unitPricePaise":59900}]',
  59900, '[{"method":"cash","amountPaise":59900}]', '{"phone":"9800000001"}'))$$, 'bill 104, moved 10 days back below');
select lives_ok($$select create_sale(pg_temp.sale('105', '001', '[{"productId":"00000000-0000-4000-8000-0000000000d2","quantity":3,"unitPricePaise":39900}]',
  119700, '[{"method":"cash","amountPaise":119700}]', '{"phone":"9800000001"}'))$$, 'bill 105, 3 covers');
select lives_ok($$select create_sale(pg_temp.sale('106', '001', '[{"productId":"00000000-0000-4000-8000-0000000000d3","quantity":1,"unitPricePaise":59900}]',
  59900, '[{"method":"cash","amountPaise":59900}]'))$$, 'bill 106, moved to 2025 below');
select lives_ok($$select create_sale(pg_temp.sale('107', '001', '[{"productId":"00000000-0000-4000-8000-0000000000d3","quantity":1,"unitPricePaise":59900}]',
  59900, '[{"method":"cash","amountPaise":59900}]'))$$, 'bill 107, moved to last month below');
select pg_temp.act_as('a1');
select lives_ok($$select create_sale(pg_temp.sale('103', '002', '[{"productId":"00000000-0000-4000-8000-0000000000d3","quantity":1,"unitPricePaise":59900}]',
  59900, '[{"method":"cash","amountPaise":59900}]'))$$, 'bill 103 at A2');

reset role;
update sales set sold_at = now() - interval '10 days' where id = pg_temp.uid('104');
update sales set sold_at = '2025-03-15 12:00+05:30', financial_year = '2024-25' where id = pg_temp.uid('106');
update sales set sold_at = date_trunc('month', now()) - interval '2 days' where id = pg_temp.uid('107');
create temp table lines as select right(sale_id::text, 3) as sale, line_no, id from sale_items;
create temp table bill_101 as
  select (select md5(row_to_json(s)::text) from sales s where s.id = pg_temp.uid('101')) as sale,
    (select md5(string_agg(row_to_json(i)::text, '' order by i.line_no)) from sale_items i where i.sale_id = pg_temp.uid('101')) as lines;
create function pg_temp.item(p_sale text, p_line int, p_qty int, p_imei text default null) returns jsonb language sql as $$
  select jsonb_strip_nulls(jsonb_build_object('saleItemId', (select id from lines where sale = p_sale and line_no = p_line),
    'quantity', p_qty, 'imei', p_imei));
$$;
grant select on lines, bill_101 to authenticated;
grant execute on function pg_temp.item(text, int, int, text) to authenticated;
set local role authenticated;

-- Refusals ------------------------------------------------------------------------------------------------
select pg_temp.act_as('a2');
select throws_ok($$select create_return(pg_temp.ret('c90', '103', jsonb_build_array(pg_temp.item('103', 1, 1)), 59900, 59900, 'cash'))$$,
  'P0001', 'not_allowed', 'staff cannot take back on another shop''s bill');
select throws_ok($$select create_return(pg_temp.ret('c90', '101', jsonb_build_array(pg_temp.item('102', 1, 1)), 59900, 59900, 'cash'))$$,
  'P0001', 'not_allowed', 'a line from another bill is refused');
select throws_ok($$select create_return(pg_temp.ret('c90', '101', '[]', 0, 0))$$, 'P0001', 'no_items', 'nothing chosen');
select throws_ok($$select create_return(pg_temp.ret('c90', '101', jsonb_build_array(pg_temp.item('101', 2, 1), pg_temp.item('101', 2, 1)), 50000, 50000, 'cash'))$$,
  'P0001', 'bad_quantity', 'the same line twice');
select throws_ok($$select create_return(pg_temp.ret('c90', '101', jsonb_build_array(pg_temp.item('101', 2, 0)), 0, 0))$$,
  'P0001', 'too_many', 'zero pieces');
select throws_ok($$select create_return(pg_temp.ret('c90', '101', jsonb_build_array(pg_temp.item('101', 2, 4)), 100000, 0))$$,
  'P0001', 'too_many', 'more than were sold');
select throws_ok($$select create_return(pg_temp.ret('c90', '101', jsonb_build_array(pg_temp.item('101', 2, 1)), 25000, 0, null, 'broken'))$$,
  'P0001', 'bad_reason', 'a reason from the list is needed');
select throws_ok($$select create_return(pg_temp.ret('c90', '101', jsonb_build_array(pg_temp.item('101', 2, 1)), 25001, 0))$$,
  'P0001', 'total_changed', 'a different value is refused');
select throws_ok($$select create_return(pg_temp.ret('c90', '101', jsonb_build_array(pg_temp.item('101', 2, 1)), 25000, 1, 'cash'))$$,
  'P0001', 'refund_changed', 'a different split between due and money back is refused');
select throws_ok($$select create_return(pg_temp.ret('c90', '102', jsonb_build_array(pg_temp.item('102', 1, 1)), 59900, 59900))$$,
  'P0001', 'bad_payment', 'money back needs a way to pay it');
select throws_ok($$select create_return(pg_temp.ret('c90', '102', jsonb_build_array(pg_temp.item('102', 1, 1)), 59900, 59900, 'bank'))$$,
  'P0001', 'bad_payment', 'only cash, UPI or card');
select throws_ok($$select create_return(pg_temp.ret('c90', '101', jsonb_build_array(pg_temp.item('101', 1, 1, '350000000000001')), 1499900, 1299900, 'cash'))$$,
  'P0001', 'ask_owner', 'staff cannot take back a phone');
select throws_ok($$select create_return(pg_temp.ret('c90', '104', jsonb_build_array(pg_temp.item('104', 1, 1)), 59900, 59900, 'cash'))$$,
  'P0001', 'ask_owner', 'staff cannot take back from a bill older than 7 days');
select pg_temp.act_as('b1');
select throws_ok($$select create_return(pg_temp.ret('c90', '101', jsonb_build_array(pg_temp.item('101', 2, 1)), 25000, 0))$$,
  'P0001', 'not_allowed', 'another business cannot');
select pg_temp.act_as('a1');
select throws_ok($$select create_return(pg_temp.ret('c90', '106', jsonb_build_array(pg_temp.item('106', 1, 1)), 59900, 59900, 'cash'))$$,
  'P0001', 'too_late', 'no credit note after 30 November of the next financial year');
select throws_ok($$select create_return(pg_temp.ret('c90', '101', jsonb_build_array(pg_temp.item('101', 1, 1, '350000000000003')), 1499900, 1299900, 'cash'))$$,
  'P0001', 'imei_mismatch', 'another phone''s IMEI is refused');
select throws_ok($$select create_return(pg_temp.ret('c90', '101', jsonb_build_array(pg_temp.item('101', 1, 1)), 1499900, 1299900, 'cash'))$$,
  'P0001', 'imei_mismatch', 'a phone needs its IMEI');
select is_empty('select 1 from credit_notes', 'after refusals: no credit note');
select is_empty($$select 1 from stock_movements where reason = 'customer_return'$$, 'after refusals: no stock back');
select results_eq($$select quantity from stock_levels where shop_id = pg_temp.uid('001') order by product_id$$,
  $$values (4), (5)$$, 'after refusals: stock as the bills left it');

-- First return: staff, 1 cover of bill 101 -----------------------------------------------------------------
select pg_temp.act_as('a2');
select results_eq($$select r->>'noteNumber' like 'ABCD/__-__/C0001', length(r->>'noteNumber') <= 16, r->>'dueLoweredPaise', r->>'refundPaise', r->>'refundMethod'
  from create_return(pg_temp.ret('c01', '101', jsonb_build_array(pg_temp.item('101', 2, 1)), 25000, 0)) r$$,
  $$values (true, true, '25000', '0', null::text)$$, 'staff take back a cover: its own number, all off the due');
select results_eq('select taxable_paise, cgst_paise, sgst_paise, total_paise from credit_notes',
  $$values (21188::bigint, 1906::bigint, 1906::bigint, 25000::bigint)$$, 'GST given back is what the bill charged minus what it charges for the 2 kept');
select results_eq($$select kind::text, amount_paise, sale_id, credit_note_id from customer_dues where kind = 'return'$$,
  $$values ('return', -25000::bigint, pg_temp.uid('101'), pg_temp.uid('c01'))$$, 'the due comes down');
select is_empty('select 1 from payments where credit_note_id is not null', 'no money back while the customer owed more');
select is((select quantity from stock_levels where product_id = pg_temp.uid('0d2') and shop_id = pg_temp.uid('001')), 5, 'the cover is back in stock');
select results_eq($$select change, sale_id, credit_note_id from stock_movements where reason = 'customer_return'$$,
  $$values (1, pg_temp.uid('101'), pg_temp.uid('c01'))$$, 'and the movement says so');
select results_eq($$select (select md5(row_to_json(s)::text) from sales s where s.id = pg_temp.uid('101')),
  (select md5(string_agg(row_to_json(i)::text, '' order by i.line_no)) from sale_items i where i.sale_id = pg_temp.uid('101'))$$,
  'select sale, lines from bill_101', 'the bill itself is unchanged');
select is(create_return(pg_temp.ret('c01', '101', jsonb_build_array(pg_temp.item('101', 2, 1)), 25000, 0))->>'totalPaise', '25000',
  'sending it again answers the same');
select results_eq($$select (select count(*) from credit_notes), (select quantity from stock_levels where product_id = pg_temp.uid('0d2') and shop_id = pg_temp.uid('001'))$$,
  $$values (1::bigint, 5)$$, 'and saves it once');
select throws_ok($$select create_return(pg_temp.ret('c01', '101', jsonb_build_array(pg_temp.item('101', 2, 2)), 50000, 0))$$,
  'P0001', 'already_saved', 'a changed return with the same id is not dropped silently');

-- The rest of bill 101: the owner, after a payment came in ---------------------------------------------------
select lives_ok($$select take_payment(jsonb_build_object('id', pg_temp.uid('f01'), 'customerId', (select id from customers where phone = '9800000001'),
  'shopId', pg_temp.uid('001'), 'amountPaise', 100000, 'method', 'cash'))$$, 'Asha pays 1,000');
select pg_temp.act_as('a1');
select throws_ok($$select create_return(pg_temp.ret('c02', '101', jsonb_build_array(pg_temp.item('101', 1, 1, '350000000000002'), pg_temp.item('101', 2, 2), pg_temp.item('101', 3, 1)),
  1609800, 1434800, 'cash'))$$, 'P0001', 'refund_changed', 'a split worked out before the payment is refused');
select results_eq($$select r->>'noteNumber' like 'ABCD/__-__/C0002', r->>'dueLoweredPaise', r->>'refundPaise', r->>'refundMethod'
  from create_return(pg_temp.ret('c02', '101', jsonb_build_array(pg_temp.item('101', 1, 1, '350000000000002'), pg_temp.item('101', 2, 2), pg_temp.item('101', 3, 1)),
  1609800, 1534800, 'cash')) r$$, $$values (true, '75000', '1534800', 'cash')$$, 'the owner takes back the rest with the phone''s second IMEI');
select results_eq($$select taxable_paise, cgst_paise, total_paise from credit_notes where id = pg_temp.uid('c02')$$,
  $$values (1364236::bigint, 122782::bigint, 1609800::bigint)$$, 'the second credit note');
select results_eq($$select method::text, amount_paise, shop_id, sale_id from payments where credit_note_id = pg_temp.uid('c02')$$,
  $$values ('cash', -1534800::bigint, pg_temp.uid('001'), pg_temp.uid('101'))$$, 'the money goes back from the bill''s shop');
select is((select sum(amount_paise) from customer_dues where customer_id = (select id from customers where phone = '9800000001') and shop_id = pg_temp.uid('001')),
  0::numeric, 'Asha owes nothing at A1 now');
select results_eq($$select sum(taxable_paise), sum(cgst_paise), sum(sgst_paise), sum(total_paise) from credit_notes where sale_id = pg_temp.uid('101')$$,
  $$select taxable_paise::numeric, cgst_paise::numeric, sgst_paise::numeric, total_paise::numeric from sales where id = pg_temp.uid('101')$$,
  'the credit notes of a fully returned bill add up to the bill exactly');
select is((select status::text from stock_units where id = pg_temp.uid('0e1')), 'in_stock', 'the phone is back in stock');
select is((select status from find_for_sale(pg_temp.uid('001'), '350000000000002')), 'ok', 'and can be sold again');
select throws_ok($$select create_return(pg_temp.ret('c03', '101', jsonb_build_array(pg_temp.item('101', 3, 1)), 59900, 59900, 'cash'))$$,
  'P0001', 'too_many', 'nothing is left to take back');
select pg_temp.act_as('a2');
select lives_ok($$select create_sale(pg_temp.sale('108', '001',
  '[{"productId":"00000000-0000-4000-8000-0000000000d1","unitId":"00000000-0000-4000-8000-0000000000e1","quantity":1,"unitPricePaise":1499900}]', 1499900,
  '[{"method":"cash","amountPaise":1499900}]', '{"name":"Ravi","phone":"9800000002"}'))$$, 'the returned phone is sold again');

-- Walk-in and rounding --------------------------------------------------------------------------------
select lives_ok($$select create_return(pg_temp.ret('c04', '102', jsonb_build_array(pg_temp.item('102', 1, 1)), 59900, 59900, 'cash', 'not_wanted'))$$,
  'staff take back a walk-in''s charger');
select results_eq($$select customer_id, sale_id, amount_paise from payments where credit_note_id = pg_temp.uid('c04')$$,
  $$values (null::uuid, pg_temp.uid('102'), -59900::bigint)$$, 'paid back in cash, with no customer');
select is_empty($$select 1 from customer_dues where credit_note_id = pg_temp.uid('c04')$$, 'and no due row');
select lives_ok($$select create_return(pg_temp.ret('c05', '105', jsonb_build_array(pg_temp.item('105', 1, 1)), 39900, 39900, 'upi'))$$, 'cover 1 of 3');
select lives_ok($$select create_return(pg_temp.ret('c06', '105', jsonb_build_array(pg_temp.item('105', 1, 1)), 39900, 39900, 'cash'))$$, 'cover 2 of 3');
select lives_ok($$select create_return(pg_temp.ret('c07', '105', jsonb_build_array(pg_temp.item('105', 1, 1)), 39900, 39900, 'card'))$$, 'cover 3 of 3');
select results_eq($$select cgst_paise from credit_notes where sale_id = pg_temp.uid('105') order by sequence$$,
  $$values (3044::bigint), (3043::bigint), (3043::bigint)$$, 'one at a time, the GST given back adds up to the line''s');

-- Owner: old bills and the other shop -------------------------------------------------------------------
select pg_temp.act_as('a1');
select lives_ok($$select create_return(pg_temp.ret('c08', '104', jsonb_build_array(pg_temp.item('104', 1, 1)), 59900, 59900, 'cash'))$$,
  'the owner can take back from an older bill');
select ok((select create_return(pg_temp.ret('c09', '103', jsonb_build_array(pg_temp.item('103', 1, 1)), 59900, 59900, 'cash'))->>'noteNumber') like 'A2/__-__/C0001',
  'each shop has its own credit note numbers');

-- Cancel and return do not mix --------------------------------------------------------------------------
select throws_ok($$select cancel_sale(pg_temp.uid('101'))$$, 'P0001', 'has_returns', 'a bill with returns cannot be cancelled');
select is((select status::text from sales where id = pg_temp.uid('101')), 'done', 'and stays done');
select lives_ok($$select create_sale(pg_temp.sale('109', '001', '[{"productId":"00000000-0000-4000-8000-0000000000d3","quantity":1,"unitPricePaise":59900}]',
  59900, '[{"method":"cash","amountPaise":59900}]'))$$, 'bill 109');
select lives_ok($$select cancel_sale(pg_temp.uid('109'))$$, 'a bill from this month can still be cancelled');
select throws_ok($$select create_return(pg_temp.ret('c10', '109', jsonb_build_array(pg_temp.item('109', 1, 1)), 59900, 59900, 'cash'))$$,
  'P0001', 'bill_cancelled', 'nothing can come back on a cancelled bill');
select throws_ok($$select cancel_sale(pg_temp.uid('107'))$$, 'P0001', 'use_return', 'a bill from an earlier month is not cancelled');

-- Access ----------------------------------------------------------------------------------------------
select pg_temp.act_as('a2');
select results_eq($$select count(*), count(*) filter (where shop_id <> pg_temp.uid('001')) from credit_notes$$,
  $$values (7::bigint, 0::bigint)$$, 'staff see their own shop''s credit notes only');
select is((select count(*) from credit_note_items where shop_id <> pg_temp.uid('001')), 0::bigint, 'and lines');
select throws_ok($$insert into credit_notes (id, business_id, shop_id, sale_id, note_number, financial_year, sequence, issued_by, reason,
  taxable_paise, cgst_paise, sgst_paise, total_paise, due_lowered_paise, refund_paise, request_md5)
  values (gen_random_uuid(), '00000000-0000-4000-8000-00000000000a', pg_temp.uid('001'), pg_temp.uid('102'), 'X', '2026-27', 99,
  (select id from staff where name = 'Staff'), 'other', 0, 0, 0, 0, 0, 0, '')$$, '42501', null, 'staff cannot write a credit note directly');
select throws_ok($$update credit_notes set total_paise = 0$$, '42501', null, 'or change one');
select throws_ok($$delete from credit_note_items$$, '42501', null, 'or delete a line');
select pg_temp.act_as('b1');
select is_empty('select 1 from credit_notes', 'another business sees no credit notes');

-- Reads -----------------------------------------------------------------------------------------------
select pg_temp.act_as('a1');
select results_eq($$select (h->>'returnsPaise')::bigint, (h->>'returns')::bigint, (h->>'cashPaise')::bigint, (h->>'upiCardPaise')::bigint, (h->>'pendingPaise')::bigint
  from home_summary(pg_temp.uid('001')) h$$,
  $$values (1874300::bigint, 7::bigint, 2179500::bigint, 934800::bigint, 200000::bigint)$$,
  'Home: returns today get their own numbers; how today''s bills were paid is unchanged by money paid back');
select results_eq($$select (m->>'returnsPaise')::bigint, (m->>'returns')::bigint, (m->>'paidBackPaise')::bigint, (m->>'cashPaise')::bigint
  from money_summary(pg_temp.uid('001'), 'today') m$$,
  $$select 1874300::bigint, 7::bigint, 1774300::bigint, sum(amount_paise)::bigint from payments where shop_id = pg_temp.uid('001') and method = 'cash'$$,
  'Money: returns, money paid back, and cash in net of it');
select results_eq($$select amount_paise, pending_paise, reference like '%/C0001' from customer_ledger((select id from customers where phone = '9800000001'), pg_temp.uid('001'))
  where kind = 'return' order by at, reference limit 1$$,
  $$values (25000::bigint, 25000::bigint, true)$$, 'the customer''s history lists the return and what came off the due');
select is((select count(*) from customer_ledger((select id from customers where phone = '9800000001')) where kind = 'return'), 6::bigint,
  'every return of the customer''s bills');
select results_eq($$select name, pieces, spent_paise from customer_purchase_report(current_date - 30, current_date + 1)$$,
  $$values ('Ravi', 1, 1499900::bigint)$$, 'the report counts what was kept: Asha returned everything');
select results_eq($$select sum(taxable_paise), sum(cgst_paise + sgst_paise), sum(total_paise) from gst_register where sale_id = pg_temp.uid('101')$$,
  $$values (0::numeric, 0::numeric, 0::numeric)$$, 'GST register: a fully returned bill nets to nothing');
select is((select count(*) from gst_register where doc = 'credit_note' and against_number = (select invoice_number from sales where id = pg_temp.uid('101'))),
  4::bigint, 'credit note lines name the bill they are against');
select is_empty($$select 1 from gst_register where sale_id = pg_temp.uid('109')$$, 'a cancelled bill is not in the register');
select results_eq($$select id, sale_item_id from find_bills(null, '350000000000002')$$,
  $$values (pg_temp.uid('108'), (select id from sale_items where sale_id = pg_temp.uid('108'))), (pg_temp.uid('101'), (select id from lines where sale = '101' and line_no = 1))$$,
  'an IMEI finds every bill of that phone, newest first, with the line');
select results_eq($$select id from find_bills(null, 'C0002')$$, $$values (pg_temp.uid('101'))$$, 'a credit note number finds its bill');
select is((select returned_paise from find_bills(null, 'C0002')), 1634800::bigint, 'with how much came back');
select pg_temp.act_as('a2');
select is_empty($$select 1 from find_bills(null, 'A2/')$$, 'staff do not find another shop''s bills');
select is((select count(*) from find_bills(null, '00001')), 3::bigint, 'part of a mobile number finds the customer''s bills');

-- Kept as made, and the helpers ------------------------------------------------------------------------
reset role;
select throws_ok($$update credit_notes set reason = 'other'$$, 'P0001', null, 'credit notes cannot be changed, even by the database owner');
select throws_ok($$delete from credit_notes$$, 'P0001', null, 'or deleted');
select throws_ok($$update sale_items set description = 'x'$$, 'P0001', null, 'bill lines cannot be changed');
select throws_ok($$insert into credit_note_items (business_id, shop_id, credit_note_id, sale_item_id, quantity, imei, taxable_paise, tax_paise, total_paise)
  values ('00000000-0000-4000-8000-00000000000a', pg_temp.uid('001'), pg_temp.uid('c01'), (select id from lines where sale = '101' and line_no = 1), 1, '350000000000001', 0, 0, 0)$$,
  '23505', null, 'a phone line comes back only once');
select is_empty('select 1 from sale_items where private.gst_half(total_paise, gst_rate_bp) * 2 <> tax_paise', 'the GST helper agrees with every sale line');
select results_eq($$select private.financial_year('2027-03-31'), private.financial_year('2027-04-01')$$, $$values ('2026-27', '2027-28')$$,
  'financial years run April to March');

select * from finish();
rollback;
