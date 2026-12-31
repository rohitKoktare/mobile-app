-- Returns: a customer brings back some or all of a bill. The bill stays exactly as it was. A credit note
-- (CGST Act s.34), numbered per shop per financial year, records what came back. Stock goes back. The value
-- first lowers what the customer owes the bill's shop, and the rest is paid back as cash, UPI or card.
-- Staff take back accessories within 7 days in their own shop; phones and older bills need the owner.
-- A bill with a return cannot be cancelled, and a bill is cancelled only in its own month.

alter table public.sale_items add constraint sale_items_id_business_key unique (id, business_id);

create table public.credit_notes (
  id uuid primary key,                                         -- made on the phone
  business_id uuid not null,
  shop_id uuid not null,                                       -- always the bill's shop
  sale_id uuid not null,                                       -- kind, buyer GSTIN, customer: read from the bill
  note_number text not null check (length(note_number) <= 16), -- ABCD/26-27/C0001 (Rule 53(1A)(c))
  financial_year text not null check (financial_year ~ '^[0-9]{4}-[0-9]{2}$'),  -- of the credit note's date
  sequence integer not null check (sequence > 0),
  issued_at timestamptz not null default now(),
  issued_by uuid not null,
  reason text not null check (reason in ('faulty', 'not_wanted', 'wrong_item', 'other')),
  taxable_paise bigint not null check (taxable_paise >= 0),
  cgst_paise bigint not null check (cgst_paise >= 0),
  sgst_paise bigint not null check (sgst_paise >= 0),
  total_paise bigint not null check (total_paise >= 0),
  due_lowered_paise bigint not null check (due_lowered_paise >= 0),
  refund_paise bigint not null check (refund_paise >= 0),
  refund_method public.payment_method,
  request_md5 text not null,                                   -- to recognise a repeat of the same save
  constraint credit_notes_id_business_key unique (id, business_id),
  unique (shop_id, financial_year, sequence),
  unique (business_id, financial_year, note_number),
  constraint credit_notes_shop_fkey foreign key (shop_id, business_id) references public.shops (id, business_id),
  constraint credit_notes_sale_fkey foreign key (sale_id, business_id) references public.sales (id, business_id),
  constraint credit_notes_staff_fkey foreign key (issued_by, business_id) references public.staff (id, business_id),
  check (total_paise = taxable_paise + cgst_paise + sgst_paise),
  check (cgst_paise = sgst_paise),
  check (total_paise = due_lowered_paise + refund_paise),
  check ((refund_paise > 0) = (refund_method is not null))
);
create index credit_notes_sale on public.credit_notes (sale_id);
create index credit_notes_shop_day on public.credit_notes (shop_id, issued_at);

create table public.credit_note_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null,
  shop_id uuid not null,                       -- shop records carry shop_id; keeps the access rule simple
  credit_note_id uuid not null,
  sale_item_id uuid not null,                  -- description, HSN, price and rate come from this bill line
  quantity integer not null check (quantity > 0),
  imei text check (imei ~ '^[0-9]{15}$'),      -- phones: the IMEI checked at the counter
  taxable_paise bigint not null check (taxable_paise >= 0),
  tax_paise bigint not null check (tax_paise >= 0 and tax_paise % 2 = 0),   -- CGST + SGST, equal halves
  total_paise bigint not null check (total_paise >= 0),
  unique (credit_note_id, sale_item_id),
  constraint credit_note_items_note_fkey foreign key (credit_note_id, business_id)
    references public.credit_notes (id, business_id),
  constraint credit_note_items_line_fkey foreign key (sale_item_id, business_id)
    references public.sale_items (id, business_id),
  constraint credit_note_items_shop_fkey foreign key (shop_id, business_id) references public.shops (id, business_id),
  check (total_paise = taxable_paise + tax_paise),
  check (imei is null or quantity = 1)
);
create index credit_note_items_line on public.credit_note_items (sale_item_id);
-- A phone line comes back once.
create unique index credit_note_items_phone_once on public.credit_note_items (sale_item_id) where imei is not null;

-- Links from money, dues and stock to the credit note.
alter table public.payments add column credit_note_id uuid,
  add constraint payments_credit_note_fkey foreign key (credit_note_id, business_id)
    references public.credit_notes (id, business_id),
  add constraint payments_refund_negative check (credit_note_id is null or amount_paise < 0);
alter table public.customer_dues add column credit_note_id uuid,
  add constraint customer_dues_credit_note_fkey foreign key (credit_note_id, business_id)
    references public.credit_notes (id, business_id);
alter table public.stock_movements add column credit_note_id uuid,
  add constraint stock_movements_credit_note_fkey foreign key (credit_note_id, business_id)
    references public.credit_notes (id, business_id);

-- Kept as made. Bill lines are never updated by anything; this makes it a rule.
create function private.refuse_change() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception '% rows are kept as made and cannot be changed or deleted', tg_table_name;
end;
$$;
create trigger keep_credit_notes before update or delete on public.credit_notes
  for each row execute function private.refuse_change();
create trigger keep_credit_note_items before update or delete on public.credit_note_items
  for each row execute function private.refuse_change();
create trigger keep_sale_lines before update on public.sale_items
  for each row execute function private.refuse_change();

-- Read-only for the app: own shop for staff, every shop for the owner. No cost anywhere in these tables.
alter table public.credit_notes enable row level security;
alter table public.credit_note_items enable row level security;
grant select on public.credit_notes, public.credit_note_items to authenticated;
create policy "own shop" on public.credit_notes for select to authenticated using (private.can_use_shop(shop_id));
create policy "own shop" on public.credit_note_items for select to authenticated using (private.can_use_shop(shop_id));

-- Helpers. create_sale is not touched; gst_half is its inline formula, called only with values >= 0,
-- so SQL round() and JS Math.round() always agree.
create function private.gst_half(p_value bigint, p_rate integer) returns bigint
language sql immutable set search_path = '' as $$
  select round(p_value::numeric * p_rate / (2 * (10000 + p_rate)))::bigint;
$$;

-- April to March: 2027-03-31 is in 2026-27, 2027-04-01 in 2027-28.
create function private.financial_year(p_day date) returns text
language sql immutable set search_path = '' as $$
  select y || '-' || lpad(((y + 1) % 100)::text, 2, '0')
  from (select extract(year from p_day)::integer - case when extract(month from p_day) < 4 then 1 else 0 end as y) t;
$$;

create function private.credit_note_result(p_id uuid) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object('creditNoteId', c.id, 'noteNumber', c.note_number, 'totalPaise', c.total_paise,
    'dueLoweredPaise', c.due_lowered_paise, 'refundPaise', c.refund_paise, 'refundMethod', c.refund_method)
  from public.credit_notes c where c.id = p_id;
$$;

-- Take items back on a bill: credit note, stock back, due lowered first, then money back. All or nothing.
-- "id" is made on the phone, so sending the same return twice saves it once.
create function public.create_return(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me public.staff;
  sale public.sales;
  line public.sale_items;
  item jsonb;
  v_id uuid := (p->>'id')::uuid;
  v_reason text := p->>'reason';
  v_method text := nullif(p->>'refundMethod', '');
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_lines jsonb := '[]';
  v_md5 text;
  v_qty integer;
  v_left integer;
  v_imei text;
  v_half bigint;
  v_total bigint := 0;
  v_cgst bigint := 0;
  v_owed bigint := 0;
  v_due bigint;
  v_refund bigint;
  v_fy text;
  v_seq integer;
  v_number text;
begin
  select * into me from public.staff where user_id = auth.uid() and active;
  if me.id is null or v_id is null then raise exception 'not_allowed'; end if;

  -- One save at a time per business: the same lock as create_sale, cancel_sale and take_payment.
  perform 1 from public.businesses where id = me.business_id for update;

  -- A repeat after a lost answer gets the same answer and changes nothing. This is checked first,
  -- because the first save already lowered the balance and the stock, so the checks below would now fail.
  select request_md5 into v_md5 from public.credit_notes where id = v_id and business_id = me.business_id;
  if found then
    if v_md5 is distinct from md5(p::text) then raise exception 'already_saved'; end if;
    return private.credit_note_result(v_id);
  end if;

  select * into sale from public.sales where id = (p->>'saleId')::uuid and business_id = me.business_id;
  if sale.id is null or not private.can_use_shop(sale.shop_id) then raise exception 'not_allowed'; end if;
  if sale.status = 'cancelled' then raise exception 'bill_cancelled'; end if;
  if sale.discount_paise <> 0 then raise exception 'not_allowed'; end if;  -- every discount is inside line prices
  -- CGST Act s.34(2): no credit note after 30 November following the end of the bill's financial year.
  if v_today > make_date(left(sale.financial_year, 4)::integer + 1, 11, 30) then raise exception 'too_late'; end if;
  if me.role <> 'owner' and v_today - (sale.sold_at at time zone 'Asia/Kolkata')::date > 7 then
    raise exception 'ask_owner';
  end if;
  if v_reason is null or v_reason not in ('faulty', 'not_wanted', 'wrong_item', 'other') then
    raise exception 'bad_reason';
  end if;
  if coalesce(jsonb_array_length(p->'items'), 0) = 0 then raise exception 'no_items'; end if;
  if (select count(distinct x->>'saleItemId') from jsonb_array_elements(p->'items') x)
    <> jsonb_array_length(p->'items') then
    raise exception 'bad_quantity';
  end if;

  -- First pass: check every line and work out its amounts. Nothing is written yet.
  for item in select * from jsonb_array_elements(p->'items') loop
    select * into line from public.sale_items where id = (item->>'saleItemId')::uuid and sale_id = sale.id;
    if line.id is null then raise exception 'not_allowed'; end if;
    v_qty := (item->>'quantity')::integer;
    v_left := line.quantity - coalesce((select sum(quantity) from public.credit_note_items where sale_item_id = line.id), 0);
    if v_qty is null or v_qty < 1 or v_qty > v_left then raise exception 'too_many' using detail = line.description; end if;
    v_imei := null;
    if line.unit_id is not null then
      if me.role <> 'owner' then raise exception 'ask_owner'; end if;   -- phones: owner only
      v_imei := trim(item->>'imei');
      if not exists (select 1 from public.unit_imeis where unit_id = line.unit_id and imei = v_imei) then
        raise exception 'imei_mismatch' using detail = line.description;   -- either SIM slot is accepted
      end if;
    end if;
    -- GST to give back: what the bill charged for the pieces kept before this return, minus what create_sale
    -- would charge for the pieces kept after it. A line returned in any number of steps gives back exactly its GST.
    v_half := private.gst_half(v_left::bigint * line.unit_price_paise, line.gst_rate_bp)
            - private.gst_half((v_left - v_qty)::bigint * line.unit_price_paise, line.gst_rate_bp);
    v_total := v_total + v_qty * line.unit_price_paise;    -- the price actually charged, after any price edit
    v_cgst := v_cgst + v_half;
    v_lines := v_lines || jsonb_build_object('line', line.id, 'lineNo', line.line_no, 'product', line.product_id,
      'unit', line.unit_id, 'qty', v_qty, 'imei', v_imei, 'total', v_qty * line.unit_price_paise, 'half', v_half);
  end loop;
  if (p->>'totalPaise')::bigint is distinct from v_total then raise exception 'total_changed'; end if;

  -- What the customer owes the bill's shop comes down first. Only the rest goes back as money.
  if sale.customer_id is not null then
    select coalesce(sum(amount_paise), 0) into v_owed from public.customer_dues
    where customer_id = sale.customer_id and shop_id = sale.shop_id;
  end if;
  v_due := least(v_total, greatest(v_owed, 0));
  v_refund := v_total - v_due;
  if (p->>'refundPaise')::bigint is distinct from v_refund then raise exception 'refund_changed'; end if;
  if v_refund > 0 and coalesce(v_method, '') not in ('cash', 'upi', 'card') then raise exception 'bad_payment'; end if;
  if v_refund = 0 then v_method := null; end if;

  -- Own series per shop per financial year of today. The business lock makes max + 1 safe and gap-free.
  v_fy := private.financial_year(v_today);
  select coalesce(max(sequence), 0) + 1 into v_seq from public.credit_notes
  where shop_id = sale.shop_id and financial_year = v_fy;
  select invoice_code || '/' || substring(v_fy from 3) || '/C' || lpad(v_seq::text, greatest(4, length(v_seq::text)), '0')
  into v_number from public.shops where id = sale.shop_id;
  if length(v_number) > 16 then raise exception 'number_too_long'; end if;

  insert into public.credit_notes (id, business_id, shop_id, sale_id, note_number, financial_year, sequence, issued_by,
    reason, taxable_paise, cgst_paise, sgst_paise, total_paise, due_lowered_paise, refund_paise, refund_method, request_md5)
  values (v_id, me.business_id, sale.shop_id, sale.id, v_number, v_fy, v_seq, me.id, v_reason,
    v_total - 2 * v_cgst, v_cgst, v_cgst, v_total, v_due, v_refund, v_method::public.payment_method, md5(p::text));

  -- Second pass, in the bill's line order: credit note lines, stock back, movements.
  for item in select x from jsonb_array_elements(v_lines) x order by (x->>'lineNo')::integer loop
    insert into public.credit_note_items (business_id, shop_id, credit_note_id, sale_item_id, quantity, imei,
      taxable_paise, tax_paise, total_paise)
    values (me.business_id, sale.shop_id, v_id, (item->>'line')::uuid, (item->>'qty')::integer, item->>'imei',
      (item->>'total')::bigint - 2 * (item->>'half')::bigint, 2 * (item->>'half')::bigint, (item->>'total')::bigint);
    if item->>'unit' is not null then
      -- The phone's own row goes back into stock. Its IMEIs never change.
      update public.stock_units set status = 'in_stock'
      where id = (item->>'unit')::uuid and business_id = me.business_id and shop_id = sale.shop_id and status = 'sold';
      if not found then raise exception 'not_sold' using detail = item->>'imei'; end if;
    else
      insert into public.stock_levels (shop_id, product_id, business_id, quantity)
      values (sale.shop_id, (item->>'product')::uuid, me.business_id, (item->>'qty')::integer)
      on conflict (shop_id, product_id) do update set quantity = public.stock_levels.quantity + excluded.quantity;
    end if;
    insert into public.stock_movements (business_id, shop_id, product_id, unit_id, change, reason, sale_id,
      credit_note_id, made_by)
    values (me.business_id, sale.shop_id, (item->>'product')::uuid, (item->>'unit')::uuid, (item->>'qty')::integer,
      'customer_return', sale.id, v_id, me.id);
  end loop;

  if v_due > 0 then
    insert into public.customer_dues (business_id, shop_id, customer_id, kind, amount_paise, sale_id, credit_note_id)
    values (me.business_id, sale.shop_id, sale.customer_id, 'return', -v_due, sale.id, v_id);
  end if;
  if v_refund > 0 then
    insert into public.payments (business_id, shop_id, customer_id, sale_id, credit_note_id, method, amount_paise,
      received_by)
    values (me.business_id, sale.shop_id, sale.customer_id, sale.id, v_id, v_method::public.payment_method, -v_refund,
      me.id);
  end if;
  return private.credit_note_result(v_id);
end;
$$;

-- Cancel: as before, but not once items came back, and only in the bill's own month. A month already
-- reported in GSTR-1 is corrected with a credit note instead.
create or replace function public.cancel_sale(p_sale uuid, p_reason text default null) returns void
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
  if exists (select 1 from public.credit_notes where sale_id = sale.id) then raise exception 'has_returns'; end if;
  if date_trunc('month', sale.sold_at at time zone 'Asia/Kolkata') < date_trunc('month', now() at time zone 'Asia/Kolkata') then
    raise exception 'use_return';
  end if;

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

-- Home: how today's bills were paid leaves out money paid back on returns; returns made today get a row.
create or replace function public.home_numbers(p_shop uuid default null) returns json
language sql stable security invoker set search_path = '' as $$
  with day as (
    select date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata' as starts
  ),
  today as (
    select s.id, s.total_paise
    from public.sales s, day
    where s.status = 'done' and s.sold_at >= day.starts
      and (p_shop is null or s.shop_id = p_shop)
  ),
  paid as (
    select
      coalesce(sum(p.amount_paise) filter (where p.method = 'cash'), 0)::bigint as cash,
      coalesce(sum(p.amount_paise) filter (where p.method <> 'cash'), 0)::bigint as upi_card
    from public.payments p where p.sale_id in (select id from today) and p.credit_note_id is null
  ),
  sold as (select coalesce(sum(total_paise), 0)::bigint as total, count(*) as bills from today),
  back as (
    select coalesce(sum(c.total_paise), 0)::bigint as total, count(*) as notes
    from public.credit_notes c, day
    where c.issued_at >= day.starts and (p_shop is null or c.shop_id = p_shop)
  ),
  customers as (
    select sum(d.amount_paise) as owed from public.customer_dues d
    where p_shop is null or d.shop_id = p_shop
    group by d.customer_id having sum(d.amount_paise) > 0
  ),
  vendors as (
    select sum(d.amount_paise) as owed from public.vendor_dues d
    where p_shop is null or d.shop_id = p_shop
    group by d.vendor_id having sum(d.amount_paise) > 0
  ),
  low as (
    select distinct k.product_id
    from public.shop_stock k join public.products p on p.id = k.product_id
    where p.active and k.quantity <= p.low_stock_limit and (p_shop is null or k.shop_id = p_shop)
  )
  select json_build_object(
    'soldPaise', sold.total,
    'bills', sold.bills,
    'cashPaise', paid.cash,
    'upiCardPaise', paid.upi_card,
    'pendingPaise', sold.total - paid.cash - paid.upi_card,
    'returnsPaise', back.total,
    'returns', back.notes,
    'customersOwePaise', (select coalesce(sum(owed), 0)::bigint from customers),
    'customersOwing', (select count(*) from customers),
    -- Vendor amounts are the owner's business only, so staff get null and the row is hidden.
    'vendorsOwedPaise', case when private.owns((select private.my_business()))
      then (select coalesce(sum(owed), 0)::bigint from vendors) end,
    'vendorsOwed', case when private.owns((select private.my_business()))
      then (select count(*) from vendors) end,
    'lowStock', (select count(*) from low)
  )
  from sold, paid, back;
$$;

-- Money: returns in the period and how much was paid back. Cash and UPI/card in are already net of refunds,
-- because a refund is a negative payment dated when it was paid.
create or replace function public.money_summary(p_shop uuid default null, p_period text default 'today') returns json
language sql stable security invoker set search_path = '' as $$
  with span as (
    select case when p_period = 'month'
      then date_trunc('month', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata'
      else date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata' end as starts
  ),
  sold as (
    select coalesce(sum(s.total_paise), 0)::bigint as total, count(*) as bills
    from public.sales s, span
    where s.status = 'done' and s.sold_at >= span.starts and (p_shop is null or s.shop_id = p_shop)
  ),
  back as (
    select coalesce(sum(c.total_paise), 0)::bigint as total, count(*) as notes,
      coalesce(sum(c.refund_paise), 0)::bigint as paid_back
    from public.credit_notes c, span
    where c.issued_at >= span.starts and (p_shop is null or c.shop_id = p_shop)
  ),
  got as (
    select
      coalesce(sum(p.amount_paise) filter (where p.method = 'cash'), 0)::bigint as cash,
      coalesce(sum(p.amount_paise) filter (where p.method <> 'cash'), 0)::bigint as digital
    from public.payments p, span
    where p.received_at >= span.starts and (p_shop is null or p.shop_id = p_shop)
  ),
  paid as (
    select coalesce(sum(vp.amount_paise), 0)::bigint as out
    from public.vendor_payments vp, span
    where vp.paid_at >= span.starts and (p_shop is null or vp.shop_id = p_shop)
  )
  select json_build_object(
    'salesPaise', sold.total,
    'bills', sold.bills,
    'returnsPaise', back.total,
    'returns', back.notes,
    'paidBackPaise', back.paid_back,
    'cashPaise', got.cash,
    'digitalPaise', got.digital,
    -- Owner only; staff see null and the row is hidden.
    'vendorPaidPaise', case when private.owns((select private.my_business())) then paid.out end
  )
  from sold, back, got, paid;
$$;

-- A customer's history also lists returns. For a return, pending_paise is what came off the due.
create or replace function public.customer_ledger(p_customer uuid, p_shop uuid default null)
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
  union all
  select c.issued_at, 'return',
    (select string_agg(si.description, ', ' order by si.line_no) from public.credit_note_items ci
       join public.sale_items si on si.id = ci.sale_item_id where ci.credit_note_id = c.id),
    c.note_number, 'done', c.total_paise, c.due_lowered_paise, c.sale_id
  from public.credit_notes c join public.sales s on s.id = c.sale_id
  where s.customer_id = p_customer and (p_shop is null or c.shop_id = p_shop)
  order by 1 desc
  limit 100;
$$;

-- The customer report counts only what was kept: pieces and spend net of returns. Someone who returned
-- everything is left out, so they are not sent offers for it.
create or replace function public.customer_purchase_report(p_from date, p_to date, p_product uuid default null,
  p_shop uuid default null)
returns table (customer_id uuid, name text, phone text, consent boolean,
  orders integer, pieces integer, spent_paise bigint, last_bought_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
declare
  me public.staff;
begin
  select * into me from public.staff where user_id = auth.uid() and active;
  if me.id is null or me.role <> 'owner' then raise exception 'not_allowed'; end if;
  if p_shop is not null and not exists (
    select 1 from public.shops where id = p_shop and business_id = me.business_id
  ) then raise exception 'not_allowed'; end if;

  return query
  select c.id as customer_id, c.name, c.phone, (c.promo_consent_at is not null) as consent,
    count(distinct s.id) filter (where si.quantity > coalesce(r.qty, 0))::integer as orders,
    coalesce(sum(si.quantity - coalesce(r.qty, 0)), 0)::integer as pieces,
    coalesce(sum(si.total_paise - coalesce(r.total, 0)), 0)::bigint as spent_paise,
    max(s.sold_at) as last_bought_at
  from public.sales s
  join public.sale_items si on si.sale_id = s.id
  join public.customers c on c.id = s.customer_id
  left join lateral (
    select sum(ci.quantity) as qty, sum(ci.total_paise) as total
    from public.credit_note_items ci where ci.sale_item_id = si.id
  ) r on true
  where s.business_id = me.business_id and s.status = 'done'
    and (s.sold_at at time zone 'Asia/Kolkata')::date between p_from and p_to
    and (p_shop is null or s.shop_id = p_shop)
    and (p_product is null or si.product_id = p_product)
  group by c.id, c.name, c.phone
  having sum(si.quantity - coalesce(r.qty, 0)) > 0
  order by spent_paise desc, last_bought_at desc;
end;
$$;

-- Finding a bill: the latest ones, or by an IMEI (either slot), the end of the invoice number, 3 or more
-- digits of the customer's mobile, or the end of a credit-note number. An IMEI match also says which line.
create function public.find_bills(p_shop uuid default null, p_text text default '')
returns table (id uuid, invoice_number text, sold_at timestamptz, status text, total_paise bigint,
  customer_name text, shop_name text, returned_paise bigint, sale_item_id uuid)
language sql stable security invoker set search_path = '' as $$
  with q as (
    select trim(coalesce(p_text, '')) as text, regexp_replace(coalesce(p_text, ''), '\D', '', 'g') as digits
  ),
  by_imei as (
    select si.sale_id, si.id as sale_item_id
    from public.sale_items si join public.unit_imeis i on i.unit_id = si.unit_id, q
    where q.text ~ '^[0-9]{15}$' and i.imei = q.text
  )
  select s.id, s.invoice_number, s.sold_at, s.status::text, s.total_paise, c.name, sh.name,
    coalesce((select sum(cn.total_paise) from public.credit_notes cn where cn.sale_id = s.id), 0)::bigint,
    b.sale_item_id
  from public.sales s
  join public.shops sh on sh.id = s.shop_id
  left join public.customers c on c.id = s.customer_id
  left join by_imei b on b.sale_id = s.id
  cross join q
  where (p_shop is null or s.shop_id = p_shop) and (
    q.text = ''
    or b.sale_id is not null
    or s.invoice_number ilike '%' || q.text
    -- A mobile number is typed as digits (maybe with spaces, + or -); "C0002" is not a mobile number.
    or (q.text ~ '^[0-9 +-]+$' and length(q.digits) between 3 and 14 and c.phone like '%' || q.digits || '%')
    or exists (select 1 from public.credit_notes cn where cn.sale_id = s.id and cn.note_number ilike '%' || q.text)
  )
  order by s.sold_at desc, s.financial_year desc, s.sequence desc
  limit 100;
$$;

-- Every invoice line and every credit-note line, by the date of the document: the base for GST reports.
-- Credit notes are negative, so a fully returned bill nets to nothing. Cancelled bills stay out, as before.
create view public.gst_register with (security_invoker = true) as
  select s.business_id, s.shop_id, 'invoice'::text as doc, s.id as sale_id, s.invoice_number as number,
    (s.sold_at at time zone 'Asia/Kolkata')::date as day, s.invoice_number as against_number,
    (s.sold_at at time zone 'Asia/Kolkata')::date as against_day, s.kind, s.buyer_gstin, i.hsn, i.gst_rate_bp,
    i.quantity, i.taxable_paise, i.tax_paise / 2 as cgst_paise, i.tax_paise / 2 as sgst_paise, i.total_paise
  from public.sales s join public.sale_items i on i.sale_id = s.id
  where s.status = 'done'
  union all
  select c.business_id, c.shop_id, 'credit_note', c.sale_id, c.note_number, (c.issued_at at time zone 'Asia/Kolkata')::date,
    s.invoice_number, (s.sold_at at time zone 'Asia/Kolkata')::date, s.kind, s.buyer_gstin, i.hsn, i.gst_rate_bp,
    -ci.quantity, -ci.taxable_paise, -ci.tax_paise / 2, -ci.tax_paise / 2, -ci.total_paise
  from public.credit_notes c
  join public.credit_note_items ci on ci.credit_note_id = c.id
  join public.sale_items i on i.id = ci.sale_item_id
  join public.sales s on s.id = c.sale_id;

revoke execute on all functions in schema private from public, anon;
revoke execute on function public.create_return(jsonb), public.find_bills(uuid, text) from public, anon;
grant execute on function public.create_return(jsonb), public.find_bills(uuid, text) to authenticated;
grant select on public.gst_register to authenticated;
-- create or replace keeps the existing grants on the replaced functions.
