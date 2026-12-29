-- The Money tab's cash summary: what came in and went out, for today or this month.
-- Runs with the reader's own access, so staff only ever see their own shop. Money paid out to
-- vendors is owner-only (the access rules hide vendor_payments from staff), so staff get null there.
create function public.money_summary(p_shop uuid default null, p_period text default 'today') returns json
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
    'cashPaise', got.cash,
    'digitalPaise', got.digital,
    -- Owner only; staff see null and the row is hidden.
    'vendorPaidPaise', case when private.owns((select private.my_business())) then paid.out end
  )
  from sold, got, paid;
$$;

revoke execute on function public.money_summary(uuid, text) from public, anon;
grant execute on function public.money_summary(uuid, text) to authenticated;
