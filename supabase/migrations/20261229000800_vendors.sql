-- Vendors and what the shop owes them (the money-out side of udhaar).
-- Vendor dues, bills and payments are owner-only (the access rules keep staff out), so these reads
-- return nothing for staff. Paying a vendor is one function: money out and a balance-reducing due, together.

-- The vendor list: everyone, those owed the most first. Searchable by name or number.
-- owed_paise and oldest_at are for the shop in view, or (owner) all shops when p_shop is null.
create function public.vendors_overview(p_shop uuid default null, p_search text default '')
returns table (id uuid, name text, phone text, owed_paise bigint, oldest_at timestamptz)
language sql stable security invoker set search_path = '' as $$
  with digits as (select regexp_replace(trim(coalesce(p_search, '')), '\D', '', 'g') as only),
  bal as (
    select d.vendor_id,
      sum(d.amount_paise) as owed,
      min(d.made_at) filter (where d.amount_paise > 0) as oldest
    from public.vendor_dues d
    where p_shop is null or d.shop_id = p_shop
    group by d.vendor_id
  )
  select v.id, v.name, v.phone, coalesce(b.owed, 0)::bigint as owed_paise,
    case when coalesce(b.owed, 0) > 0 then b.oldest end as oldest_at
  from public.vendors v
  left join bal b on b.vendor_id = v.id, digits
  where trim(coalesce(p_search, '')) = ''
    or v.name ilike '%' || trim(p_search) || '%'
    or (length(digits.only) >= 3 and v.phone like '%' || digits.only || '%')
  order by (coalesce(b.owed, 0) > 0) desc, coalesce(b.owed, 0) desc, v.name
  limit 100;
$$;

-- One vendor's history, newest first: each costed bill with what is still owed on it, and each
-- standalone payment made. A bill whose cost the owner has not entered yet is not here; it waits on
-- the "Cost not entered" screen until it is costed, and then it shows as a due.
create function public.vendor_ledger(p_vendor uuid, p_shop uuid default null)
returns table (at timestamptz, kind text, title text, reference text,
  amount_paise bigint, pending_paise bigint, purchase_id uuid)
language sql stable security invoker set search_path = '' as $$
  select p.bill_date::timestamptz, 'bill',
    (select string_agg(distinct pr.name, ', ') from public.purchase_items pi
     join public.products pr on pr.id = pi.product_id where pi.purchase_id = p.id),
    p.bill_number, p.total_paise,
    coalesce((select sum(d.amount_paise) from public.vendor_dues d where d.purchase_id = p.id), 0)::bigint,
    p.id
  from public.purchases p
  where p.vendor_id = p_vendor and p.kind = 'vendor_bill' and p.total_paise is not null
    and (p_shop is null or p.shop_id = p_shop)
  union all
  select vp.paid_at, 'payment', vp.method::text, null, vp.amount_paise, 0, null
  from public.vendor_payments vp
  where vp.vendor_id = p_vendor and vp.purchase_id is null and (p_shop is null or vp.shop_id = p_shop)
  order by 1 desc
  limit 100;
$$;

-- Pay a vendor towards what is owed: one money-out row and one balance-reducing due, together or not
-- at all. Owner only. "id" is made on the phone, so pressing save twice after a lost answer pays once.
create function public.pay_vendor(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me public.staff;
  existing public.vendor_payments;
  vend public.vendors;
  v_id uuid := (p->>'id')::uuid;
  v_vendor uuid := (p->>'vendorId')::uuid;
  v_shop uuid := (p->>'shopId')::uuid;
  v_amount bigint := (p->>'amountPaise')::bigint;
  v_method text := p->>'method';
begin
  select * into me from public.staff where user_id = auth.uid() and active and role = 'owner';
  if me.id is null or v_id is null then raise exception 'not_allowed'; end if;

  -- One money change at a time per business, so a double tap cannot record two.
  perform 1 from public.businesses where id = me.business_id for update;
  select * into existing from public.vendor_payments where id = v_id and business_id = me.business_id;
  if found then
    if existing.vendor_id is distinct from v_vendor or existing.amount_paise is distinct from v_amount
      or existing.method::text is distinct from v_method then raise exception 'already_saved'; end if;
    return jsonb_build_object('paymentId', v_id);
  end if;

  if v_amount is null or v_amount <= 0 then raise exception 'bad_price'; end if;
  if v_method not in ('cash', 'upi', 'bank') then raise exception 'bad_payment'; end if;
  select * into vend from public.vendors where id = v_vendor and business_id = me.business_id;
  if vend.id is null then raise exception 'not_allowed'; end if;

  -- Reduce what is owed at the shop given, or (all shops) the shop this vendor is owed the most.
  if v_shop is null then
    select d.shop_id into v_shop from public.vendor_dues d
    where d.vendor_id = v_vendor group by d.shop_id
    order by sum(d.amount_paise) desc, d.shop_id limit 1;
  end if;
  if v_shop is null or not private.can_use_shop(v_shop) then raise exception 'not_allowed'; end if;

  insert into public.vendor_payments (id, business_id, shop_id, vendor_id, method, amount_paise, paid_by)
  values (v_id, me.business_id, v_shop, v_vendor, v_method::public.payment_method, v_amount, me.id);
  insert into public.vendor_dues (business_id, shop_id, vendor_id, kind, amount_paise, payment_id)
  values (me.business_id, v_shop, v_vendor, 'payment', -v_amount, v_id);
  return jsonb_build_object('paymentId', v_id);
end;
$$;

revoke execute on function public.vendors_overview(uuid, text), public.vendor_ledger(uuid, uuid),
  public.pay_vendor(jsonb) from public, anon;
grant execute on function public.vendors_overview(uuid, text), public.vendor_ledger(uuid, uuid),
  public.pay_vendor(jsonb) to authenticated;
