-- Demo shop for this laptop only. `supabase db reset` loads it; it is never sent to the live database.
-- Sign in with 9000000001 (owner) or 9000000002 (staff, Shop 1). Password for both: demo-shop-1

do $$
declare
  biz uuid := gen_random_uuid();
  shop1 uuid := gen_random_uuid();
  shop2 uuid := gen_random_uuid();
  owner_user uuid := gen_random_uuid();
  staff_user uuid := gen_random_uuid();
  owner_id uuid := gen_random_uuid();
  staff_id uuid := gen_random_uuid();
  phone_product uuid := gen_random_uuid();
  fy text := case when extract(month from now() at time zone 'Asia/Kolkata') >= 4
    then to_char(now() at time zone 'Asia/Kolkata', 'YYYY') || '-' || to_char(now() at time zone 'Asia/Kolkata' + interval '1 year', 'YY')
    else to_char(now() at time zone 'Asia/Kolkata' - interval '1 year', 'YYYY') || '-' || to_char(now() at time zone 'Asia/Kolkata', 'YY') end;
  names text[] := array['Ganesh Patil','Sunita Jadhav','Amol Shinde','Pooja Kulkarni','Vikas More','Rekha Pawar',
    'Imran Shaikh','Kiran Deshmukh','Manisha Gaikwad','Sachin Bhosale','Anita Chavan','Nilesh Kale','Farida Khan','Santosh Mane'];
  -- Rupees owed to Shop 1. The first one is on today's bill. Together: 62,300
  owed bigint[] := array[8000,12500,6400,5200,4800,4500,4100,3700,3300,2900,2500,2100,1500,800];
  cust uuid; prod uuid; vend uuid; buy uuid; bill uuid; unit uuid;
  i int;
begin
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change, email_change_token_new)
  select '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.email,
      extensions.crypt('demo-shop-1', extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
  from (values (owner_user, '9000000001@login.invalid'), (staff_user, '9000000002@login.invalid')) u(id, email);
  insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
  select gen_random_uuid(), u.id, u.id::text, 'email',
      json_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true), now(), now(), now()
  from auth.users u where u.id in (owner_user, staff_user);

  insert into public.businesses (id, name, gstin) values (biz, 'Demo Mobiles', '27AAAAA0000A1Z5'); -- made-up demo GSTIN
  insert into public.shops (id, business_id, name, invoice_code) values
    (shop1, biz, 'Shop 1', 'S1'), (shop2, biz, 'Shop 2', 'S2');
  insert into public.staff (id, business_id, user_id, role, shop_id, name, phone) values
    (owner_id, biz, owner_user, 'owner', null, 'Demo Owner', '9000000001'),
    (staff_id, biz, staff_user, 'staff', shop1, 'Demo Staff', '9000000002');

  -- Phones: 3 in Shop 1, 1 in Shop 2, plus the one sold today
  insert into public.products (id, business_id, kind, brand, name, variant, sku, hsn, gst_rate_bp, price_paise)
    values (phone_product, biz, 'phone', 'Demo', 'Phone A15', '6 GB, 128 GB, blue', 'P-0001', '8517', 1800, 4825000);
  insert into public.product_costs values (phone_product, biz, 4300000);
  for i in 1..5 loop
    insert into public.stock_units (business_id, shop_id, product_id, status)
      values (biz, case when i = 4 then shop2 else shop1 end, phone_product,
        case when i = 5 then 'sold' else 'in_stock' end::public.unit_status) returning id into unit;
    insert into public.unit_imeis (business_id, imei, unit_id, slot) values
      (biz, '35000000000' || (1000 + i * 2), unit, 1), (biz, '35000000000' || (1001 + i * 2), unit, 2);
  end loop;

  -- Accessories: 6 running low in Shop 1, 4 with plenty
  for i in 1..10 loop
    insert into public.products (business_id, kind, name, sku, hsn, gst_rate_bp, price_paise, low_stock_limit)
      values (biz, 'accessory',
        (array['Fast charger 25 W','USB-C cable 1 m','Tempered glass A15','Back cover A15','Earphones','Neckband',
          'Power bank 10,000 mAh','Car charger','Phone stand','OTG adapter'])[i],
        'A-' || lpad(i::text, 4, '0'), '8517', 1800, 19900 + i * 5000, 5) returning id into prod;
    insert into public.product_costs values (prod, biz, 10000 + i * 2500);
    insert into public.stock_levels (shop_id, product_id, business_id, quantity) values
      (shop1, prod, biz, case when i <= 6 then i - 1 else 20 end), (shop2, prod, biz, 12);
  end loop;

  -- Customers and what they owe
  for i in 1..14 loop
    insert into public.customers (business_id, name, phone)
      values (biz, names[i], '98000000' || lpad(i::text, 2, '0')) returning id into cust;
    if i = 1 then
      insert into public.sales (business_id, shop_id, customer_id, invoice_number, financial_year, sequence,
          sold_by, taxable_paise, cgst_paise, sgst_paise, total_paise)
        values (biz, shop1, cust, 'S1/' || substring(fy from 3) || '/0001', fy, 1, staff_id, 4088984, 368008, 368008, 4825000)
        returning id into bill;
      insert into public.sale_items (business_id, sale_id, product_id, unit_id, description, hsn, quantity,
          unit_price_paise, gst_rate_bp, taxable_paise, tax_paise, total_paise)
        values (biz, bill, phone_product, unit, 'Phone A15, 6 GB, 128 GB, blue', '8517', 1, 4825000, 1800, 4088984, 736016, 4825000);
      insert into public.payments (business_id, shop_id, customer_id, sale_id, method, amount_paise, received_by) values
        (biz, shop1, cust, bill, 'cash', 1840000, staff_id),
        (biz, shop1, cust, bill, 'upi', 2185000, staff_id);
      insert into public.invoice_counters values (shop1, fy, 1);
    end if;
    insert into public.customer_dues (business_id, shop_id, customer_id, kind, amount_paise, sale_id)
      values (biz, shop1, cust, case when i = 1 then 'bill' else 'opening' end::public.due_kind, owed[i] * 100,
        case when i = 1 then bill end);
  end loop;
  -- One of them also owes Shop 2
  insert into public.customer_dues (business_id, shop_id, customer_id, kind, amount_paise)
    values (biz, shop2, cust, 'opening', 150000);

  -- Vendors: Shop 1 owes 1,18,202 on three bills
  for i in 1..3 loop
    insert into public.vendors (business_id, name) values (biz, 'Demo Vendor ' || i) returning id into vend;
    insert into public.purchases (business_id, shop_id, vendor_id, bill_number, bill_date, total_paise)
      values (biz, shop1, vend, 'V-' || i, current_date - i * 7, (array[7200000, 3120200, 1500000])[i]) returning id into buy;
    insert into public.vendor_dues (business_id, shop_id, vendor_id, kind, amount_paise, purchase_id)
      values (biz, shop1, vend, 'bill', (array[7200000, 3120200, 1500000])[i], buy);
  end loop;
end;
$$;
