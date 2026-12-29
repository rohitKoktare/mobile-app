-- Adding stock: from a vendor's bill, or stock that was already in the shop when the app started.
-- Staff can add stock but never see or enter cost. Their bills wait for the owner to fill the cost in.

alter type public.payment_method add value 'bank';

create type public.purchase_kind as enum ('vendor_bill', 'opening');

alter table public.purchases
  alter column vendor_id drop not null,
  alter column total_paise drop not null, -- null: waiting for the owner to enter the cost
  add column kind public.purchase_kind not null default 'vendor_bill',
  add column with_gst boolean not null default false,
  add column request_md5 text, -- fingerprint of what the phone sent, to recognise a repeat
  add check (kind = 'opening' or vendor_id is not null);

alter table public.purchase_items
  alter column cost_paise drop not null, -- for one piece, before GST when the bill has GST
  add column labels_needed integer not null default 0 check (labels_needed >= 0);
create index purchase_items_purchase on public.purchase_items (purchase_id);

create unique index vendors_name on public.vendors (business_id, lower(name));

create table public.vendor_payments (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null,
  shop_id uuid not null,
  vendor_id uuid not null,
  purchase_id uuid,
  method public.payment_method not null,
  amount_paise bigint not null check (amount_paise > 0),
  paid_at timestamptz not null default now(),
  paid_by uuid,
  unique (id, business_id),
  foreign key (shop_id, business_id) references public.shops (id, business_id),
  foreign key (vendor_id, business_id) references public.vendors (id, business_id),
  foreign key (purchase_id, business_id) references public.purchases (id, business_id),
  foreign key (paid_by, business_id) references public.staff (id, business_id)
);
alter table public.vendor_payments enable row level security;
grant select on public.vendor_payments to authenticated;
create policy "owner only" on public.vendor_payments for select to authenticated
  using (private.owns(business_id));

alter table public.vendor_dues
  add column payment_id uuid,
  add foreign key (payment_id, business_id) references public.vendor_payments (id, business_id);

-- Photos of vendor bills. Anyone in the business can add one, only the owner can open them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('vendor-bills', 'vendor-bills', false, 10485760, array['image/jpeg', 'image/png', 'image/webp']);

create policy "vendor bills: add" on storage.objects for insert to authenticated
  with check (bucket_id = 'vendor-bills'
    and (storage.foldername(name))[1] = (select private.my_business())::text);
create policy "vendor bills: owner opens" on storage.objects for select to authenticated
  using (bucket_id = 'vendor-bills'
    and (storage.foldername(name))[1] = (select private.my_business())::text
    and private.owns((select private.my_business())));

-- Finding products by a scanned code or typed words. The exact code comes first.
create function public.find_products(p_text text)
returns table (id uuid, kind public.product_kind, brand text, name text, variant text, sku text,
  barcode text, gst_rate_bp integer, price_paise bigint)
language sql stable security invoker set search_path = '' as $$
  select p.id, p.kind, p.brand, p.name, p.variant, p.sku, p.barcode, p.gst_rate_bp, p.price_paise
  from public.products p
  where p.active and (
    p.barcode = trim(p_text) or lower(p.sku) = lower(trim(p_text))
    or not exists (
      select 1 from regexp_split_to_table(lower(trim(p_text)), '\s+') as word
      where position(word in lower(concat_ws(' ', p.brand, p.name, p.variant, p.sku))) = 0
    )
  )
  order by (p.barcode is not distinct from trim(p_text) or lower(p.sku) = lower(trim(p_text))) desc,
    p.name, p.variant
  limit 30;
$$;

-- P-0001 for phones, A-0001 for accessories. The caller holds the lock on the business.
create function private.next_sku(p_business uuid, p_kind public.product_kind) returns text
language sql set search_path = '' as $$
  with prefix as (select case p_kind when 'phone' then 'P-' else 'A-' end as letters),
  next as (
    select coalesce(max(substring(p.sku from 3)::integer), 0) + 1 as n
    from public.products p, prefix
    where p.business_id = p_business and p.sku ~ ('^' || prefix.letters || '[0-9]{1,9}$')
  )
  select prefix.letters || lpad(next.n::text, greatest(4, length(next.n::text)), '0') from prefix, next;
$$;

-- Works out the bill once every item has a cost: tax, total, latest cost, what is owed and what was paid.
-- Does nothing while a cost is missing.
create function private.finish_purchase(p_purchase uuid, p_staff uuid, p_paid bigint, p_method text,
  p_expected_total bigint) returns void
language plpgsql set search_path = '' as $$
declare
  bill public.purchases;
  v_total bigint;
  v_tax bigint;
  v_payment uuid;
begin
  select * into strict bill from public.purchases where id = p_purchase;

  if exists (select 1 from public.purchase_items where purchase_id = p_purchase and cost_paise is null) then
    if p_paid > 0 then raise exception 'cost_missing'; end if;
    return;
  end if;

  update public.purchase_items i
  set tax_paise = case when bill.with_gst
    then round(i.quantity::numeric * i.cost_paise * i.gst_rate_bp / 10000) else 0 end
  where i.purchase_id = p_purchase;

  select sum(quantity * cost_paise + tax_paise), sum(tax_paise) into v_total, v_tax
  from public.purchase_items where purchase_id = p_purchase;

  -- The phone shows this total before saving. If the two differ, save nothing.
  if p_expected_total is distinct from v_total then
    raise exception 'total_changed' using detail = v_total::text;
  end if;
  if p_paid < 0 or p_paid > v_total then raise exception 'paid_too_much'; end if;
  if p_paid > 0 and bill.kind = 'opening' then raise exception 'not_allowed'; end if;

  update public.purchases set total_paise = v_total, tax_paise = v_tax where id = p_purchase;

  insert into public.product_costs (product_id, business_id, last_cost_paise)
  select distinct on (i.product_id) i.product_id, i.business_id, i.cost_paise
  from public.purchase_items i where i.purchase_id = p_purchase
  on conflict (product_id) do update set last_cost_paise = excluded.last_cost_paise, updated_at = now();

  if bill.kind = 'vendor_bill' and v_total > 0 then
    insert into public.vendor_dues (business_id, shop_id, vendor_id, kind, amount_paise, purchase_id)
    values (bill.business_id, bill.shop_id, bill.vendor_id, 'bill', v_total, p_purchase);
  end if;
  if p_paid > 0 then
    insert into public.vendor_payments (business_id, shop_id, vendor_id, purchase_id, method, amount_paise, paid_by)
    values (bill.business_id, bill.shop_id, bill.vendor_id, p_purchase, p_method::public.payment_method, p_paid, p_staff)
    returning id into v_payment;
    insert into public.vendor_dues (business_id, shop_id, vendor_id, kind, amount_paise, purchase_id, payment_id)
    values (bill.business_id, bill.shop_id, bill.vendor_id, 'payment', -p_paid, p_purchase, v_payment);
  end if;
end;
$$;

-- Saves one stock entry: vendor, new products, stock, IMEIs, and the money when the owner enters it.
-- "id" is made on the phone, so sending the same entry twice saves it once.
create function public.add_stock(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me public.staff;
  prod public.products;
  item jsonb;
  pair jsonb;
  v_imei text;
  v_id uuid := (p->>'id')::uuid;
  v_shop uuid := (p->>'shopId')::uuid;
  v_kind public.purchase_kind := (p->>'kind')::public.purchase_kind;
  v_paid bigint := coalesce((p->>'paidPaise')::bigint, 0);
  v_bill_number text := nullif(trim(p->>'billNumber'), '');
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_bill_date date := coalesce((p->>'billDate')::date, v_today);
  v_reason public.movement_reason;
  v_vendor uuid;
  v_unit uuid;
  v_cost bigint;
  v_quantity integer;
  v_labels integer;
  v_saved_md5 text;
begin
  select * into me from public.staff where user_id = auth.uid() and active;
  if me.id is null or v_id is null or not private.can_use_shop(v_shop) then
    raise exception 'not_allowed';
  end if;

  -- One entry at a time per business, so code numbers and double taps cannot clash.
  perform 1 from public.businesses where id = me.business_id for update;
  select request_md5 into v_saved_md5 from public.purchases where id = v_id and business_id = me.business_id;
  if found then
    -- The first try was saved but its answer got lost, and the entry was changed before trying again.
    if v_saved_md5 is distinct from md5(p::text) then raise exception 'already_saved'; end if;
    return private.stock_entry_result(v_id);
  end if;

  if me.role <> 'owner' and (v_paid <> 0 or exists (
    select 1 from jsonb_array_elements(p->'items') i where i->>'costPaise' is not null
  )) then
    raise exception 'not_allowed';
  end if;
  if coalesce(jsonb_array_length(p->'items'), 0) = 0 then raise exception 'no_items'; end if;

  if v_kind = 'vendor_bill' then
    v_reason := 'purchase';
    if v_bill_date > v_today then raise exception 'date_in_future'; end if;
    if p->>'vendorId' is not null then
      select id into v_vendor from public.vendors
      where id = (p->>'vendorId')::uuid and business_id = me.business_id;
    elsif trim(p->'newVendor'->>'name') <> '' then
      if exists (select 1 from public.vendors where business_id = me.business_id
          and lower(name) = lower(trim(p->'newVendor'->>'name'))) then
        raise exception 'vendor_exists';
      end if;
      insert into public.vendors (business_id, name, phone, gstin)
      values (me.business_id, trim(p->'newVendor'->>'name'), nullif(p->'newVendor'->>'phone', ''),
        nullif(p->'newVendor'->>'gstin', ''))
      returning id into v_vendor;
    end if;
    if v_vendor is null then raise exception 'no_vendor'; end if;
    if exists (select 1 from public.purchases where vendor_id = v_vendor and bill_number = v_bill_number) then
      raise exception 'bill_used';
    end if;
  else
    v_reason := 'opening';
    v_bill_number := null;
    v_bill_date := v_today;
  end if;

  if p->>'photoPath' is not null and p->>'photoPath' not like me.business_id::text || '/%' then
    raise exception 'not_allowed';
  end if;

  insert into public.purchases (id, business_id, shop_id, vendor_id, kind, bill_number, bill_date, with_gst,
    photo_path, created_by, request_md5)
  values (v_id, me.business_id, v_shop, v_vendor, v_kind, v_bill_number, v_bill_date,
    v_kind = 'vendor_bill' and coalesce((p->>'withGst')::boolean, false), p->>'photoPath', me.id, md5(p::text));

  for item in select * from jsonb_array_elements(p->'items') loop
    if item->'newProduct' is not null and jsonb_typeof(item->'newProduct') = 'object' then
      if exists (select 1 from public.products where business_id = me.business_id
          and barcode = nullif(item->'newProduct'->>'barcode', '')) then
        raise exception 'barcode_used' using detail = item->'newProduct'->>'barcode';
      end if;
      insert into public.products (id, business_id, kind, brand, name, variant, sku, barcode, hsn,
        gst_rate_bp, price_paise, low_stock_limit)
      select (item->>'productId')::uuid, me.business_id, n.kind, nullif(trim(n.brand), ''), trim(n.name),
        nullif(trim(n.variant), ''), private.next_sku(me.business_id, n.kind), nullif(n.barcode, ''),
        nullif(trim(n.hsn), ''), n."gstRateBp", n."pricePaise", n."lowStockLimit"
      from jsonb_to_record(item->'newProduct') as n(kind public.product_kind, brand text, name text,
        variant text, barcode text, hsn text, "gstRateBp" integer, "pricePaise" bigint, "lowStockLimit" integer);
    end if;

    select * into prod from public.products
    where id = (item->>'productId')::uuid and business_id = me.business_id;
    if prod.id is null then raise exception 'product_missing'; end if;
    v_cost := (item->>'costPaise')::bigint;

    if prod.kind = 'phone' then
      if coalesce(jsonb_array_length(item->'imeis'), 0) = 0 then raise exception 'imei_missing'; end if;
      for pair in select * from jsonb_array_elements(item->'imeis') loop
        if jsonb_array_length(pair) not between 1 and 2 then raise exception 'imei_missing'; end if;
        insert into public.stock_units (business_id, shop_id, product_id)
        values (me.business_id, v_shop, prod.id) returning id into v_unit;
        for i in 0 .. jsonb_array_length(pair) - 1 loop
          v_imei := pair->>i;
          if exists (select 1 from public.unit_imeis where business_id = me.business_id and imei = v_imei) then
            raise exception 'imei_used' using detail = v_imei;
          end if;
          insert into public.unit_imeis (business_id, imei, unit_id, slot)
          values (me.business_id, v_imei, v_unit, i + 1);
        end loop;
        insert into public.purchase_items (business_id, purchase_id, product_id, unit_id, quantity, cost_paise, gst_rate_bp)
        values (me.business_id, v_id, prod.id, v_unit, 1, v_cost, prod.gst_rate_bp);
        insert into public.stock_movements (business_id, shop_id, product_id, unit_id, change, reason, purchase_id, made_by)
        values (me.business_id, v_shop, prod.id, v_unit, 1, v_reason, v_id, me.id);
      end loop;
    else
      v_quantity := (item->>'quantity')::integer;
      if v_quantity is null or v_quantity not between 1 and 100000 then raise exception 'bad_quantity'; end if;
      -- No maker's barcode: each piece needs a printed label with our own code.
      v_labels := case when prod.barcode is null then v_quantity else 0 end;
      insert into public.stock_levels (shop_id, product_id, business_id, quantity)
      values (v_shop, prod.id, me.business_id, v_quantity)
      on conflict (shop_id, product_id) do update set quantity = public.stock_levels.quantity + excluded.quantity;
      insert into public.purchase_items (business_id, purchase_id, product_id, quantity, cost_paise, gst_rate_bp, labels_needed)
      values (me.business_id, v_id, prod.id, v_quantity, v_cost, prod.gst_rate_bp, v_labels);
      insert into public.stock_movements (business_id, shop_id, product_id, change, reason, purchase_id, made_by)
      values (me.business_id, v_shop, prod.id, v_quantity, v_reason, v_id, me.id);
    end if;
  end loop;

  perform private.finish_purchase(v_id, me.id, v_paid, p->>'method', (p->>'totalPaise')::bigint);
  return private.stock_entry_result(v_id);
end;
$$;

-- What the phone shows after saving. Holds no cost, so it is safe for staff.
create function private.stock_entry_result(p_purchase uuid) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'pieces', coalesce(sum(quantity), 0),
    'labels', coalesce(sum(labels_needed), 0),
    'costMissing', coalesce(bool_or(cost_paise is null), false))
  from public.purchase_items where purchase_id = p_purchase;
$$;

-- The owner fills in the cost of a bill that staff added.
create function public.enter_purchase_cost(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me public.staff;
  bill public.purchases;
begin
  select * into me from public.staff where user_id = auth.uid() and active and role = 'owner';
  select * into bill from public.purchases
  where id = (p->>'purchaseId')::uuid and business_id = me.business_id for update;
  if me.id is null or bill.id is null then raise exception 'not_allowed'; end if;
  if bill.total_paise is not null then raise exception 'cost_already_entered'; end if;

  update public.purchases
  set with_gst = kind = 'vendor_bill' and coalesce((p->>'withGst')::boolean, false)
  where id = bill.id;
  update public.purchase_items i set cost_paise = (c->>'costPaise')::bigint
  from jsonb_array_elements(p->'costs') c
  where i.purchase_id = bill.id and i.product_id = (c->>'productId')::uuid;
  if exists (select 1 from public.purchase_items where purchase_id = bill.id and cost_paise is null) then
    raise exception 'cost_missing';
  end if;

  perform private.finish_purchase(bill.id, me.id, coalesce((p->>'paidPaise')::bigint, 0), p->>'method',
    (p->>'totalPaise')::bigint);
end;
$$;

revoke execute on all functions in schema private from public, anon;
revoke execute on function private.next_sku(uuid, public.product_kind),
  private.finish_purchase(uuid, uuid, bigint, text, bigint), private.stock_entry_result(uuid) from authenticated;
revoke execute on function public.find_products(text), public.add_stock(jsonb), public.enter_purchase_cost(jsonb)
  from public, anon;
grant execute on function public.find_products(text), public.add_stock(jsonb), public.enter_purchase_cost(jsonb)
  to authenticated;

-- Home also tells the owner how many bills are waiting for a cost.
alter function public.home_summary(uuid) rename to home_numbers;
create function public.home_summary(p_shop uuid default null) returns json
language sql stable security invoker set search_path = '' as $$
  select (public.home_numbers(p_shop)::jsonb || jsonb_build_object('costsWaiting',
    case when private.owns((select private.my_business())) then (
      select count(*) from public.purchases p
      where p.total_paise is null and (p_shop is null or p.shop_id = p_shop)
    ) end))::json;
$$;
revoke execute on function public.home_summary(uuid) from public, anon;
grant execute on function public.home_summary(uuid) to authenticated;
