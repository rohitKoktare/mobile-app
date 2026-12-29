-- The Stock tab: what each product has now, and one product in detail.
-- Both run with the reader's own access, so staff only ever see their own shop.

-- The stock list: every active product with how many the shop in view holds (or all shops
-- for the owner when p_shop is null), whether it is at or below its limit, and where the
-- rest is. Search matches a scanned barcode or IMEI, our own SKU, or typed words.
-- p_sort: 'name' (default, by kind then name) or 'low' (what needs attention first).
create function public.stock_overview(p_shop uuid default null, p_kind text default '', p_search text default '',
  p_sort text default 'name')
returns table (id uuid, kind public.product_kind, name text, variant text, sku text, barcode text,
  price_paise bigint, gst_rate_bp integer, low_stock_limit integer, qty integer, low boolean, elsewhere jsonb)
language sql stable security invoker set search_path = '' as $$
  with scope as (
    select k.product_id, k.shop_id, k.quantity, sh.name as shop_name
    from public.shop_stock k join public.shops sh on sh.id = k.shop_id
  ),
  here as (
    select product_id, coalesce(sum(quantity), 0)::integer as qty from scope
    where p_shop is null or shop_id = p_shop group by product_id
  ),
  other as (
    select product_id,
      jsonb_agg(jsonb_build_object('name', shop_name, 'qty', quantity) order by shop_name) as list
    from scope where p_shop is not null and shop_id <> p_shop and quantity > 0 group by product_id
  )
  select p.id, p.kind, p.name, p.variant, p.sku, p.barcode, p.price_paise, p.gst_rate_bp, p.low_stock_limit,
    coalesce(h.qty, 0) as qty,
    (p.low_stock_limit is not null and coalesce(h.qty, 0) <= p.low_stock_limit) as low,
    coalesce(o.list, '[]'::jsonb) as elsewhere
  from public.products p
  left join here h on h.product_id = p.id
  left join other o on o.product_id = p.id
  where p.active and (p_kind = '' or p.kind = p_kind::public.product_kind) and (
    p_search = ''
    or p.barcode = trim(p_search)
    or lower(p.sku) = lower(trim(p_search))
    or exists (select 1 from public.unit_imeis i join public.stock_units u on u.id = i.unit_id
               where u.product_id = p.id and i.imei = trim(p_search))
    or not exists (
      select 1 from regexp_split_to_table(lower(trim(p_search)), '\s+') as word
      where position(word in lower(concat_ws(' ', p.brand, p.name, p.variant, p.sku))) = 0
    )
  )
  order by
    -- Order-by expressions cannot see the "low" and "qty" output names, so this repeats their formula.
    case when p_sort = 'low' then
      case when p.low_stock_limit is not null and coalesce(h.qty, 0) <= p.low_stock_limit then 0 else 1 end
    end,
    case when p_sort = 'low' then coalesce(h.qty, 0) end,
    p.kind, p.name, p.variant;
$$;

-- One product: its details, the stock in each shop in view, the IMEIs of phones in stock, and
-- the recent movements. Cost comes back only for the owner, whom the product_costs rule allows.
create function public.stock_item(p_product uuid, p_shop uuid default null) returns json
language sql stable security invoker set search_path = '' as $$
  select json_build_object(
    'id', p.id, 'kind', p.kind, 'brand', p.brand, 'name', p.name, 'variant', p.variant,
    'sku', p.sku, 'barcode', p.barcode, 'hsn', p.hsn, 'gstRateBp', p.gst_rate_bp,
    'pricePaise', p.price_paise, 'lowStockLimit', p.low_stock_limit,
    'costPaise', (select c.last_cost_paise from public.product_costs c where c.product_id = p.id),
    'shops', (
      select coalesce(json_agg(json_build_object('name', sh.name, 'qty', k.quantity) order by sh.name), '[]'::json)
      from public.shop_stock k join public.shops sh on sh.id = k.shop_id
      where k.product_id = p.id and (p_shop is null or k.shop_id = p_shop)
    ),
    'imeis', (
      select coalesce(json_agg(json_build_object('imei', x.imei, 'shop', x.shop) order by x.shop, x.imei), '[]'::json)
      from (
        select distinct on (u.id) i.imei, sh.name as shop
        from public.stock_units u
        join public.unit_imeis i on i.unit_id = u.id
        join public.shops sh on sh.id = u.shop_id
        where u.product_id = p.id and u.status = 'in_stock' and (p_shop is null or u.shop_id = p_shop)
        order by u.id, i.slot
      ) x
    ),
    'movements', (
      select coalesce(json_agg(json_build_object(
        'at', m.made_at, 'change', m.change, 'reason', m.reason::text, 'shop', sh.name) order by m.made_at desc), '[]'::json)
      from (
        select made_at, change, reason, shop_id from public.stock_movements
        where product_id = p.id and (p_shop is null or shop_id = p_shop)
        order by made_at desc limit 30
      ) m join public.shops sh on sh.id = m.shop_id
    )
  )
  from public.products p where p.id = p_product;
$$;

revoke execute on function public.stock_overview(uuid, text, text, text), public.stock_item(uuid, uuid)
  from public, anon;
grant execute on function public.stock_overview(uuid, text, text, text), public.stock_item(uuid, uuid)
  to authenticated;
