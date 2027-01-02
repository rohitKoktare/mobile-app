-- Cancelling a bill the customer has since paid towards is refused: it would leave them below zero
-- with nothing paid back. Return items lowers what is owed first and pays the rest back.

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
  -- If the customer has paid towards this bill since, cancelling would leave the shop owing them money
  -- with nothing paid back. A return pays it back, so send the owner there.
  if v_due > 0 and (select coalesce(sum(amount_paise), 0) from public.customer_dues
      where customer_id = sale.customer_id and shop_id = sale.shop_id) < v_due then
    raise exception 'paid_later';
  end if;
  if v_due <> 0 then
    insert into public.customer_dues (business_id, shop_id, customer_id, kind, amount_paise, sale_id)
    values (sale.business_id, sale.shop_id, sale.customer_id, 'cancelled', -v_due, sale.id);
  end if;

  update public.sales set status = 'cancelled', cancelled_at = now(), cancelled_by = me.id,
    cancel_reason = nullif(trim(p_reason), '')
  where id = sale.id;
end;
$$;
