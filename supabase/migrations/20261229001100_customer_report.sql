-- Customer purchase report: who bought what in a date range, for a bulk WhatsApp message or a
-- spreadsheet export. Owner only, since it can span every shop and is a marketing tool, not a
-- daily task.
create function public.customer_purchase_report(p_from date, p_to date, p_product uuid default null,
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
    count(distinct s.id)::integer as orders, coalesce(sum(si.quantity), 0)::integer as pieces,
    coalesce(sum(si.total_paise), 0)::bigint as spent_paise, max(s.sold_at) as last_bought_at
  from public.sales s
  join public.sale_items si on si.sale_id = s.id
  join public.customers c on c.id = s.customer_id
  where s.business_id = me.business_id and s.status = 'done'
    and (s.sold_at at time zone 'Asia/Kolkata')::date between p_from and p_to
    and (p_shop is null or s.shop_id = p_shop)
    and (p_product is null or si.product_id = p_product)
  group by c.id, c.name, c.phone
  order by spent_paise desc, last_bought_at desc;
end;
$$;

revoke execute on function public.customer_purchase_report(date, date, uuid, uuid) from public, anon;
grant execute on function public.customer_purchase_report(date, date, uuid, uuid) to authenticated;
