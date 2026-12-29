-- Customers and udhaar: who owes, each one's history, and taking a payment.
-- Reads run with the reader's own access, so staff only see their own shop. Taking a payment is one function.

-- The customer list: everyone, those who owe money first. Searchable by name or number.
-- owed_paise and oldest_at are for the shop in view, or (owner) all shops when p_shop is null.
create function public.customers_overview(p_shop uuid default null, p_search text default '')
returns table (id uuid, name text, phone text, owed_paise bigint, oldest_at timestamptz)
language sql stable security invoker set search_path = '' as $$
  with digits as (select regexp_replace(trim(coalesce(p_search, '')), '\D', '', 'g') as only),
  bal as (
    select d.customer_id,
      sum(d.amount_paise) as owed,
      min(d.made_at) filter (where d.amount_paise > 0) as oldest
    from public.customer_dues d
    where p_shop is null or d.shop_id = p_shop
    group by d.customer_id
  )
  select c.id, c.name, c.phone, coalesce(b.owed, 0)::bigint as owed_paise,
    case when coalesce(b.owed, 0) > 0 then b.oldest end as oldest_at
  from public.customers c
  left join bal b on b.customer_id = c.id, digits
  where trim(coalesce(p_search, '')) = ''
    or c.name ilike '%' || trim(p_search) || '%'
    or (length(digits.only) >= 3 and c.phone like '%' || digits.only || '%')
  order by (coalesce(b.owed, 0) > 0) desc, coalesce(b.owed, 0) desc, c.name
  limit 100;
$$;

-- One customer's history, newest first: each bill with what is still owed on it, and each payment taken.
-- Bill "pending" is what was left unpaid on that bill itself; the running balance is on the screen above.
create function public.customer_ledger(p_customer uuid, p_shop uuid default null)
returns table (at timestamptz, kind text, title text, reference text, status text,
  amount_paise bigint, pending_paise bigint, sale_id uuid)
language sql stable security invoker set search_path = '' as $$
  select s.sold_at, 'bill',
    (select string_agg(i.description, ', ' order by i.line_no) from public.sale_items i where i.sale_id = s.id),
    s.invoice_number, s.status::text, s.total_paise,
    coalesce((select sum(d.amount_paise) from public.customer_dues d where d.sale_id = s.id and d.kind = 'bill'), 0)::bigint,
    s.id
  from public.sales s
  where s.customer_id = p_customer and (p_shop is null or s.shop_id = p_shop)
  union all
  select p.received_at, 'payment', p.method::text, null, 'done', p.amount_paise, 0, null
  from public.payments p
  where p.customer_id = p_customer and p.sale_id is null and p.amount_paise > 0
    and (p_shop is null or p.shop_id = p_shop)
  order by 1 desc
  limit 100;
$$;

-- Take a payment towards udhaar: one money-in row and one balance-reducing due, together or not at all.
-- "id" is made on the phone, so pressing save twice after a lost answer records it once.
create function public.take_payment(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me public.staff;
  existing public.payments;
  cust public.customers;
  v_id uuid := (p->>'id')::uuid;
  v_customer uuid := (p->>'customerId')::uuid;
  v_shop uuid := (p->>'shopId')::uuid;
  v_amount bigint := (p->>'amountPaise')::bigint;
  v_method text := p->>'method';
begin
  select * into me from public.staff where user_id = auth.uid() and active;
  if me.id is null or v_id is null then raise exception 'not_allowed'; end if;

  -- One money change at a time per business, so a double tap cannot record two.
  perform 1 from public.businesses where id = me.business_id for update;
  select * into existing from public.payments where id = v_id and business_id = me.business_id;
  if found then
    if existing.customer_id is distinct from v_customer or existing.amount_paise is distinct from v_amount
      or existing.method::text is distinct from v_method then raise exception 'already_saved'; end if;
    return jsonb_build_object('paymentId', v_id);
  end if;

  if v_amount is null or v_amount <= 0 then raise exception 'bad_price'; end if;
  if v_method not in ('cash', 'upi', 'card') then raise exception 'bad_payment'; end if;
  select * into cust from public.customers where id = v_customer and business_id = me.business_id;
  if cust.id is null then raise exception 'not_allowed'; end if;

  -- Credit the shop given, or (owner, all shops) the shop this customer owes the most.
  if v_shop is null then
    select d.shop_id into v_shop from public.customer_dues d
    where d.customer_id = v_customer group by d.shop_id
    order by sum(d.amount_paise) desc, d.shop_id limit 1;
  end if;
  if v_shop is null or not private.can_use_shop(v_shop) then raise exception 'not_allowed'; end if;

  insert into public.payments (id, business_id, shop_id, customer_id, method, amount_paise, received_by)
  values (v_id, me.business_id, v_shop, v_customer, v_method::public.payment_method, v_amount, me.id);
  insert into public.customer_dues (business_id, shop_id, customer_id, kind, amount_paise, payment_id)
  values (me.business_id, v_shop, v_customer, 'payment', -v_amount, v_id);
  return jsonb_build_object('paymentId', v_id);
end;
$$;

revoke execute on function public.customers_overview(uuid, text), public.customer_ledger(uuid, uuid),
  public.take_payment(jsonb) from public, anon;
grant execute on function public.customers_overview(uuid, text), public.customer_ledger(uuid, uuid),
  public.take_payment(jsonb) to authenticated;
