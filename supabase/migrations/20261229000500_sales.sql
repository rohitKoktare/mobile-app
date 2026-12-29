-- Selling. A sale (stock, IMEI, payments, due, invoice number) is one function: all or nothing.

alter table public.sales add column request_md5 text; -- to recognise a repeat of the same save
alter table public.sale_items
  add column line_no smallint not null default 1,
  add column imei text,
  add column list_price_paise bigint check (list_price_paise >= 0); -- shows what was discounted

-- What can be sold in a shop for a scanned code or typed words.
-- Phones come one row per handset in the shop, accessories one row per product.
create function public.find_for_sale(p_shop uuid, p_text text)
returns table (product_id uuid, unit_id uuid, kind public.product_kind, name text, variant text, imei text,
  price_paise bigint, gst_rate_bp integer, in_stock integer, status text, exact boolean)
language sql stable security invoker set search_path = '' as $$
  with by_imei as (
    select p.id as product_id, u.id as unit_id, p.kind, p.name, p.variant, i.imei, p.price_paise, p.gst_rate_bp,
      1 as in_stock,
      case when u.status <> 'in_stock' then 'sold' when u.shop_id <> p_shop then 'other_shop' else 'ok' end as status,
      true as exact
    from public.unit_imeis i
    join public.stock_units u on u.id = i.unit_id
    join public.products p on p.id = u.product_id
    where i.imei = trim(p_text)
  ),
  found as (
    select f.*, (f.barcode is not distinct from trim(p_text) or lower(f.sku) = lower(trim(p_text))) as exact
    from public.find_products(p_text) f
    where not exists (select 1 from by_imei)
  )
  select r.* from (
    select * from by_imei
    union all
    select f.id, u.id, f.kind, f.name, f.variant,
      (select i.imei from public.unit_imeis i where i.unit_id = u.id order by i.slot limit 1),
      f.price_paise, f.gst_rate_bp, 1, 'ok', f.exact
    from found f
    join public.stock_units u on u.product_id = f.id and u.shop_id = p_shop and u.status = 'in_stock'
    where f.kind = 'phone'
    union all
    select f.id, null, f.kind, f.name, f.variant, null, f.price_paise, f.gst_rate_bp,
      coalesce(l.quantity, 0), case when l.quantity > 0 then 'ok' else 'none' end, f.exact
    from found f
    left join public.stock_levels l on l.product_id = f.id and l.shop_id = p_shop
    where f.kind = 'accessory'
  ) r
  order by r.exact desc, r.name, r.variant, r.imei
  limit 60;
$$;

create function private.sale_result(p_sale uuid) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object('saleId', s.id, 'invoiceNumber', s.invoice_number, 'totalPaise', s.total_paise)
  from public.sales s where s.id = p_sale;
$$;

-- "id" is made on the phone, so sending the same bill twice saves it once.
-- Prices include GST. CGST and SGST are worked out equal on each line: a counter sale is always in-state.
create function public.create_sale(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me public.staff;
  biz public.businesses;
  shop public.shops;
  prod public.products;
  cust public.customers;
  item jsonb;
  pay jsonb;
  v_id uuid := (p->>'id')::uuid;
  v_shop uuid := (p->>'shopId')::uuid;
  v_kind public.bill_kind := coalesce(p->>'kind', 'simple')::public.bill_kind;
  v_today timestamp := now() at time zone 'Asia/Kolkata';
  v_phone text := nullif(p->'customer'->>'phone', '');
  v_name text := nullif(trim(p->'customer'->>'name'), '');
  v_gstin text := nullif(p->'customer'->>'gstin', '');
  v_address text := nullif(trim(p->'customer'->>'address'), '');
  v_md5 text;
  v_total bigint := 0;
  v_half bigint := 0;   -- CGST, and also SGST
  v_paid bigint := 0;
  v_quantity integer;
  v_price bigint;
  v_line bigint;
  v_line_half bigint;
  v_line_no integer := 0;
  v_unit uuid;
  v_imei text;
  v_year integer;
  v_fy text;
  v_sequence integer;
  v_payment uuid;
begin
  select * into me from public.staff where user_id = auth.uid() and active;
  if me.id is null or v_id is null or not private.can_use_shop(v_shop) then
    raise exception 'not_allowed';
  end if;

  -- One save at a time per business, so two phones cannot sell the same thing or take the same number.
  select * into biz from public.businesses where id = me.business_id for update;
  select request_md5 into v_md5 from public.sales where id = v_id and business_id = me.business_id;
  if found then
    if v_md5 is distinct from md5(p::text) then raise exception 'already_saved'; end if;
    return private.sale_result(v_id);
  end if;
  select * into shop from public.shops where id = v_shop;

  if coalesce(jsonb_array_length(p->'items'), 0) = 0 then raise exception 'no_items'; end if;
  for item in select * from jsonb_array_elements(p->'items') loop
    v_quantity := (item->>'quantity')::integer;
    v_price := (item->>'unitPricePaise')::bigint;
    if v_quantity is null or v_quantity not between 1 and 1000 then raise exception 'bad_quantity'; end if;
    if v_price is null or v_price not between 0 and 10000000000 then raise exception 'bad_price'; end if;
    select * into prod from public.products
    where id = (item->>'productId')::uuid and business_id = me.business_id;
    if prod.id is null then raise exception 'product_missing'; end if;
    v_line := v_quantity * v_price;
    v_total := v_total + v_line;
    v_half := v_half + round(v_line::numeric * prod.gst_rate_bp / (2 * (10000 + prod.gst_rate_bp)));
  end loop;
  -- The phone shows the total before saving. If the two differ, save nothing.
  if (p->>'totalPaise')::bigint is distinct from v_total then raise exception 'total_changed'; end if;

  for pay in select * from jsonb_array_elements(coalesce(p->'payments', '[]')) loop
    if coalesce((pay->>'amountPaise')::bigint, 0) <= 0 or pay->>'method' not in ('cash', 'upi', 'card') then
      raise exception 'bad_payment';
    end if;
    v_paid := v_paid + (pay->>'amountPaise')::bigint;
  end loop;
  if v_paid > v_total then raise exception 'paid_too_much'; end if;

  if v_kind = 'gst' and biz.gstin is null then raise exception 'no_gstin'; end if;
  if v_phone is not null then
    select * into cust from public.customers where business_id = me.business_id and phone = v_phone;
    if cust.id is null then
      if v_name is null then raise exception 'customer_name'; end if;
      insert into public.customers (business_id, name, phone, gstin, address)
      values (me.business_id, v_name, v_phone, v_gstin, v_address) returning * into cust;
    else
      update public.customers
      set gstin = coalesce(v_gstin, gstin), address = coalesce(v_address, address)
      where id = cust.id;
    end if;
  elsif v_paid < v_total then
    -- Money still owed must say who, so it can be collected later. A GST invoice does not need a customer.
    raise exception 'customer_needed';
  end if;

  -- The financial year runs April to March. GST allows at most 16 characters in an invoice number.
  v_year := extract(year from v_today)::integer - case when extract(month from v_today) < 4 then 1 else 0 end;
  v_fy := v_year || '-' || lpad(((v_year + 1) % 100)::text, 2, '0');
  insert into public.invoice_counters (shop_id, financial_year, last_number) values (v_shop, v_fy, 1)
  on conflict (shop_id, financial_year) do update set last_number = public.invoice_counters.last_number + 1
  returning last_number into v_sequence;

  insert into public.sales (id, business_id, shop_id, customer_id, kind, invoice_number, financial_year, sequence,
    sold_by, buyer_gstin, taxable_paise, cgst_paise, sgst_paise, total_paise, request_md5)
  values (v_id, me.business_id, v_shop, cust.id, v_kind,
    shop.invoice_code || '/' || substring(v_fy from 3) || '/'
      || lpad(v_sequence::text, greatest(4, length(v_sequence::text)), '0'),
    v_fy, v_sequence, me.id, case when v_kind = 'gst' then v_gstin end,
    v_total - 2 * v_half, v_half, v_half, v_total, md5(p::text));

  for item in select * from jsonb_array_elements(p->'items') loop
    v_line_no := v_line_no + 1;
    v_quantity := (item->>'quantity')::integer;
    v_price := (item->>'unitPricePaise')::bigint;
    v_unit := (item->>'unitId')::uuid;
    v_imei := null;
    select * into prod from public.products where id = (item->>'productId')::uuid;

    if prod.kind = 'phone' then
      if v_unit is null or v_quantity <> 1 then raise exception 'imei_missing'; end if;
      select i.imei into v_imei from public.unit_imeis i
      where i.unit_id = v_unit and i.business_id = me.business_id order by i.slot limit 1;
      update public.stock_units set status = 'sold'
      where id = v_unit and business_id = me.business_id and shop_id = v_shop and product_id = prod.id
        and status = 'in_stock';
      if not found then raise exception 'not_in_stock' using detail = concat_ws(' ', prod.name, v_imei); end if;
    else
      v_unit := null;
      update public.stock_levels set quantity = quantity - v_quantity
      where shop_id = v_shop and product_id = prod.id and quantity >= v_quantity;
      if not found then raise exception 'not_enough_stock' using detail = prod.name; end if;
    end if;

    v_line := v_quantity * v_price;
    v_line_half := round(v_line::numeric * prod.gst_rate_bp / (2 * (10000 + prod.gst_rate_bp)));
    insert into public.sale_items (business_id, sale_id, line_no, product_id, unit_id, imei, description, hsn,
      quantity, unit_price_paise, list_price_paise, gst_rate_bp, taxable_paise, tax_paise, total_paise)
    values (me.business_id, v_id, v_line_no, prod.id, v_unit, v_imei, concat_ws(', ', prod.name, prod.variant),
      prod.hsn, v_quantity, v_price, prod.price_paise, prod.gst_rate_bp,
      v_line - 2 * v_line_half, 2 * v_line_half, v_line);
    insert into public.stock_movements (business_id, shop_id, product_id, unit_id, change, reason, sale_id, made_by)
    values (me.business_id, v_shop, prod.id, v_unit, -v_quantity, 'sale', v_id, me.id);
  end loop;

  for pay in select * from jsonb_array_elements(coalesce(p->'payments', '[]')) loop
    insert into public.payments (business_id, shop_id, customer_id, sale_id, method, amount_paise, received_by)
    values (me.business_id, v_shop, cust.id, v_id, (pay->>'method')::public.payment_method,
      (pay->>'amountPaise')::bigint, me.id);
  end loop;
  if v_total > v_paid then
    insert into public.customer_dues (business_id, shop_id, customer_id, kind, amount_paise, sale_id)
    values (me.business_id, v_shop, cust.id, 'bill', v_total - v_paid, v_id);
  end if;

  return private.sale_result(v_id);
end;
$$;

-- Bills are cancelled, never deleted: stock goes back, money is marked returned, the due is reversed.
create function public.cancel_sale(p_sale uuid, p_reason text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me public.staff;
  sale public.sales;
  line public.sale_items;
  v_due bigint;
begin
  select * into me from public.staff where user_id = auth.uid() and active and role = 'owner';
  if me.id is null then raise exception 'not_allowed'; end if;
  perform 1 from public.businesses where id = me.business_id for update;
  select * into sale from public.sales where id = p_sale and business_id = me.business_id;
  if sale.id is null then raise exception 'not_allowed'; end if;
  if sale.status = 'cancelled' then return; end if;

  for line in select * from public.sale_items where sale_id = sale.id loop
    if line.unit_id is not null then
      update public.stock_units set status = 'in_stock' where id = line.unit_id;
    else
      insert into public.stock_levels (shop_id, product_id, business_id, quantity)
      values (sale.shop_id, line.product_id, sale.business_id, line.quantity)
      on conflict (shop_id, product_id) do update set quantity = public.stock_levels.quantity + excluded.quantity;
    end if;
    insert into public.stock_movements (business_id, shop_id, product_id, unit_id, change, reason, sale_id, made_by)
    values (sale.business_id, sale.shop_id, line.product_id, line.unit_id, line.quantity, 'sale_cancelled',
      sale.id, me.id);
  end loop;

  insert into public.payments (business_id, shop_id, customer_id, sale_id, method, amount_paise, received_by)
  select business_id, shop_id, customer_id, sale_id, method, -amount_paise, me.id
  from public.payments where sale_id = sale.id;

  select coalesce(sum(amount_paise), 0) into v_due from public.customer_dues where sale_id = sale.id;
  if v_due <> 0 then
    insert into public.customer_dues (business_id, shop_id, customer_id, kind, amount_paise, sale_id)
    values (sale.business_id, sale.shop_id, sale.customer_id, 'cancelled', -v_due, sale.id);
  end if;

  update public.sales set status = 'cancelled', cancelled_at = now(), cancelled_by = me.id,
    cancel_reason = nullif(trim(p_reason), '')
  where id = sale.id;
end;
$$;

revoke execute on all functions in schema private from public, anon;
revoke execute on function private.sale_result(uuid) from authenticated;
revoke execute on function public.find_for_sale(uuid, text), public.create_sale(jsonb), public.cancel_sale(uuid, text)
  from public, anon;
grant execute on function public.find_for_sale(uuid, text), public.create_sale(jsonb), public.cancel_sale(uuid, text)
  to authenticated;
