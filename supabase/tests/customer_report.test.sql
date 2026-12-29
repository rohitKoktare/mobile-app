-- Customer purchase report: who bought what, in a date range, for a bulk message or an export.
-- Owner only. Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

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
insert into products (id, business_id, kind, name, sku, gst_rate_bp, price_paise) values
  ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-00000000000a', 'phone', 'Nova', 'P-0001', 1800, 1000000),
  ('00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-00000000000a', 'accessory', 'Cover', 'A-0001', 1800, 50000);
-- Asha has given consent; Bimal has not.
insert into customers (id, business_id, name, phone, promo_consent_at) values
  ('00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-00000000000a', 'Asha', '9800000001', now()),
  ('00000000-0000-4000-8000-0000000000c2', '00000000-0000-4000-8000-00000000000a', 'Bimal', '9800000002', null);

-- Asha: Nova 10 days ago in A1 (done), Cover 40 days ago in A1 (done), and a cancelled Cover 10 days ago (never counted).
-- Bimal: Nova 5 days ago in A2 (done).
insert into sales (id, business_id, shop_id, customer_id, status, invoice_number, financial_year, sequence,
    sold_at, taxable_paise, cgst_paise, sgst_paise, total_paise, cancelled_at) values
  ('00000000-0000-4000-8000-000000000101', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001',
    '00000000-0000-4000-8000-0000000000c1', 'done', 'A1/1', '2025-26', 1, now() - interval '10 days', 820000, 90000, 90000, 1000000, null),
  ('00000000-0000-4000-8000-000000000102', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001',
    '00000000-0000-4000-8000-0000000000c1', 'done', 'A1/2', '2025-26', 2, now() - interval '40 days', 42400, 3800, 3800, 50000, null),
  ('00000000-0000-4000-8000-000000000103', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001',
    '00000000-0000-4000-8000-0000000000c1', 'cancelled', 'A1/3', '2025-26', 3, now() - interval '10 days', 42400, 3800, 3800, 50000, now() - interval '9 days'),
  ('00000000-0000-4000-8000-000000000104', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000002',
    '00000000-0000-4000-8000-0000000000c2', 'done', 'A2/1', '2025-26', 1, now() - interval '5 days', 820000, 90000, 90000, 1000000, null);
insert into sale_items (id, business_id, sale_id, product_id, description, quantity, unit_price_paise, gst_rate_bp,
    taxable_paise, tax_paise, total_paise) values
  ('00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000101',
    '00000000-0000-4000-8000-0000000000d1', 'Nova', 1, 1000000, 1800, 820000, 180000, 1000000),
  ('00000000-0000-4000-8000-000000000202', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000102',
    '00000000-0000-4000-8000-0000000000d2', 'Cover', 1, 50000, 1800, 42400, 7600, 50000),
  ('00000000-0000-4000-8000-000000000203', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000103',
    '00000000-0000-4000-8000-0000000000d2', 'Cover', 1, 50000, 1800, 42400, 7600, 50000),
  ('00000000-0000-4000-8000-000000000204', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000104',
    '00000000-0000-4000-8000-0000000000d1', 'Nova', 1, 1000000, 1800, 820000, 180000, 1000000);

create function pg_temp.act_as(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-8000-0000000000' || p_user, 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.act_as(text) to authenticated;

set local role authenticated;

select pg_temp.act_as('a1');
select results_eq(
  $$select name, orders, pieces, spent_paise, consent from customer_purchase_report(current_date - 60, current_date) order by name$$,
  $$values ('Asha'::text, 2, 2, 1050000::bigint, true), ('Bimal'::text, 1, 1, 1000000::bigint, false)$$,
  'both customers, two done sales each counted for Asha, the cancelled one never is');

select results_eq(
  $$select name, orders, spent_paise from customer_purchase_report(current_date - 20, current_date) order by name$$,
  $$values ('Asha'::text, 1, 1000000::bigint), ('Bimal'::text, 1, 1000000::bigint)$$,
  'a narrower range drops the 40-day-old sale');

select results_eq(
  $$select name from customer_purchase_report(current_date - 60, current_date, '00000000-0000-4000-8000-0000000000d2')$$,
  $$values ('Asha'::text)$$,
  'filtering by product keeps only those who bought it');

select is((select count(*) from customer_purchase_report(current_date - 60, current_date, '00000000-0000-4000-8000-0000000000d2')
  where name = 'Bimal'), 0::bigint, 'Bimal never bought the cover');

select results_eq(
  $$select name from customer_purchase_report(current_date - 60, current_date, null, '00000000-0000-4000-8000-000000000001')$$,
  $$values ('Asha'::text)$$,
  'a shop filter keeps only that shop''s customers');

select is((select spent_paise from customer_purchase_report(current_date - 60, current_date) where name = 'Asha'),
  1050000::bigint, 'the cancelled bill is excluded from the total too');

select throws_ok($$select customer_purchase_report(current_date - 60, current_date, null, '00000000-0000-4000-8000-000000000003')$$,
  'P0001', 'not_allowed', 'a shop from another business is refused');

select pg_temp.act_as('a2');
select throws_ok($$select customer_purchase_report(current_date - 60, current_date)$$, 'P0001', 'not_allowed',
  'staff cannot open the report');

select pg_temp.act_as('b1');
select is((select count(*) from customer_purchase_report(current_date - 60, current_date)), 0::bigint,
  'another business sees no one else''s customers');

select * from finish();
rollback;
