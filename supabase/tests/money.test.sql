-- Money summary: cash in and out for today and this month. Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(10);

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000a1', 'owner@test.invalid'),
  ('00000000-0000-4000-8000-0000000000a2', 'staff@test.invalid');
insert into businesses (id, name) values ('00000000-0000-4000-8000-00000000000a', 'A');
insert into shops (id, business_id, name, invoice_code) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-00000000000a', 'A1', 'A1'),
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-00000000000a', 'A2', 'A2');
insert into staff (business_id, user_id, role, shop_id, name) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a1', 'owner', null, 'Owner'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', 'staff', '00000000-0000-4000-8000-000000000001', 'Staff');
insert into customers (id, business_id, name, phone) values
  ('00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-00000000000a', 'Asha', '9800000001');
insert into vendors (id, business_id, name) values
  ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-00000000000a', 'Vint');

-- Today: a ₹1,000 sale in A1 (cash 600 + upi 400) and a ₹700 cash sale in A2.
insert into sales (id, business_id, shop_id, invoice_number, financial_year, sequence, taxable_paise, total_paise, sold_at) values
  ('00000000-0000-4000-8000-000000000301', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', 'A1/26-27/0001', '2026-27', 1, 100000, 100000, now()),
  ('00000000-0000-4000-8000-000000000302', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000002', 'A2/26-27/0001', '2026-27', 1, 70000, 70000, now());
insert into payments (business_id, shop_id, sale_id, method, amount_paise, received_at) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000301', 'cash', 60000, now()),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000301', 'upi', 40000, now()),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000302', 'cash', 70000, now());
-- Earlier this month (never today unless it is the 1st): ₹500 cash collected towards A1 udhaar.
insert into payments (business_id, shop_id, customer_id, method, amount_paise, received_at) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000c1', 'cash', 50000,
   date_trunc('month', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata');
-- Paid a vendor ₹300 today, from A1.
insert into vendor_payments (business_id, shop_id, vendor_id, method, amount_paise, paid_at) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-0000000000d1', 'cash', 30000, now());

create function pg_temp.act_as(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-8000-0000000000' || p_user, 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.act_as(text) to authenticated;

set local role authenticated;

-- Owner, all shops, today
select pg_temp.act_as('a1');
select is(((public.money_summary(null, 'today')::jsonb)->>'salesPaise')::bigint, 170000::bigint,
  'today''s sales add up across shops');
select is(((public.money_summary(null, 'today')::jsonb)->>'bills')::bigint, 2::bigint, 'today''s bill count');
select is(((public.money_summary(null, 'today')::jsonb)->>'digitalPaise')::bigint, 40000::bigint,
  'UPI and card in are split from cash');
select is(((public.money_summary(null, 'today')::jsonb)->>'vendorPaidPaise')::bigint, 30000::bigint,
  'the owner sees money paid out to vendors');
select is(((public.money_summary(null, 'today')::jsonb)->>'cashPaise')::bigint,
  case when extract(day from (now() at time zone 'Asia/Kolkata')) = 1 then 180000 else 130000 end::bigint,
  'today counts only today''s cash, not earlier this month');

-- Owner, this month and one shop
select is(((public.money_summary(null, 'month')::jsonb)->>'cashPaise')::bigint, 180000::bigint,
  'this month also counts the earlier cash');
select is(((public.money_summary('00000000-0000-4000-8000-000000000001', 'today')::jsonb)->>'salesPaise')::bigint,
  100000::bigint, 'a shop view counts only that shop');

-- Staff: only their own shop, and no money-out
select pg_temp.act_as('a2');
select is(((public.money_summary(null, 'month')::jsonb)->>'salesPaise')::bigint, 100000::bigint,
  'staff see only their own shop''s sales');
select is(((public.money_summary(null, 'month')::jsonb)->>'cashPaise')::bigint, 110000::bigint,
  'staff cash in is their shop only');
select is((public.money_summary(null, 'month')::jsonb)->>'vendorPaidPaise', null,
  'staff never see money paid to vendors');

select * from finish();
rollback;
