-- How many of each product each shop has now. Follows the reader's own access rules.
create view public.shop_stock with (security_invoker = true) as
  select l.business_id, l.shop_id, l.product_id, l.quantity
  from public.stock_levels l
  union all
  select u.business_id, u.shop_id, u.product_id,
    (count(*) filter (where u.status = 'in_stock'))::integer
  from public.stock_units u
  group by u.business_id, u.shop_id, u.product_id;

grant select on public.shop_stock to authenticated;

-- The numbers on the Home screen, for one shop or (owner) all shops when p_shop is null.
-- Runs with the reader's own access, so staff only ever count their own shop.
create function public.home_summary(p_shop uuid default null) returns json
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
    from public.payments p where p.sale_id in (select id from today)
  ),
  sold as (select coalesce(sum(total_paise), 0)::bigint as total, count(*) as bills from today),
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
    'customersOwePaise', (select coalesce(sum(owed), 0)::bigint from customers),
    'customersOwing', (select count(*) from customers),
    -- Vendor amounts are the owner's business only, so staff get null and the row is hidden.
    'vendorsOwedPaise', case when private.owns((select private.my_business()))
      then (select coalesce(sum(owed), 0)::bigint from vendors) end,
    'vendorsOwed', case when private.owns((select private.my_business()))
      then (select count(*) from vendors) end,
    'lowStock', (select count(*) from low)
  )
  from sold, paid;
$$;

revoke execute on function public.home_summary(uuid) from public, anon;
grant execute on function public.home_summary(uuid) to authenticated;
