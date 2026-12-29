-- Who can see what. The app can only read for now: each screen that saves something
-- gets its own database function, so a sale or a stock entry is all or nothing.

create function private.my_business() returns uuid
language sql stable security definer set search_path = '' as $$
  select s.business_id from public.staff s where s.user_id = auth.uid() and s.active;
$$;

create function private.owns(p_business uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.staff s
    where s.user_id = auth.uid() and s.active and s.role = 'owner' and s.business_id = p_business
  );
$$;

-- Owners reach every shop in their business, staff only their own.
create function private.can_use_shop(p_shop uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.staff s
    join public.shops sh on sh.business_id = s.business_id
    where s.user_id = auth.uid() and s.active and sh.id = p_shop
      and (s.role = 'owner' or s.shop_id = sh.id)
  );
$$;

create function private.can_see_sale(p_sale uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.sales sa where sa.id = p_sale and private.can_use_shop(sa.shop_id)
  );
$$;

revoke all on schema private from public;
grant usage on schema private to authenticated;
revoke execute on all functions in schema private from public;
grant execute on function private.my_business(), private.owns(uuid),
  private.can_use_shop(uuid), private.can_see_sale(uuid) to authenticated;

-- Start from nothing, now and for tables added later.
revoke all on all tables in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from anon, authenticated;
-- Postgres lets everyone run new functions unless this is turned off for all schemas.
alter default privileges revoke execute on functions from public;

do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end;
$$;

grant select on public.businesses, public.shops, public.staff, public.products,
  public.product_costs, public.vendors, public.purchases, public.purchase_items,
  public.stock_units, public.unit_imeis, public.stock_levels, public.stock_movements,
  public.customers, public.sales, public.sale_items, public.payments,
  public.customer_dues, public.vendor_dues to authenticated;
-- invoice_counters: no grant and no rule, so the app can never read or change it.

-- Everyone in the business
create policy "own business" on public.businesses for select to authenticated
  using (id = (select private.my_business()));
create policy "own business" on public.staff for select to authenticated
  using (business_id = (select private.my_business()));
create policy "own business" on public.products for select to authenticated
  using (business_id = (select private.my_business()));
create policy "own business" on public.vendors for select to authenticated
  using (business_id = (select private.my_business()));
create policy "own business" on public.customers for select to authenticated
  using (business_id = (select private.my_business()));
create policy "own business" on public.unit_imeis for select to authenticated
  using (business_id = (select private.my_business()));

-- Own shop for staff, every shop for the owner
create policy "own shop" on public.shops for select to authenticated
  using (private.can_use_shop(id));
create policy "own shop" on public.stock_units for select to authenticated
  using (private.can_use_shop(shop_id));
create policy "own shop" on public.stock_levels for select to authenticated
  using (private.can_use_shop(shop_id));
create policy "own shop" on public.stock_movements for select to authenticated
  using (private.can_use_shop(shop_id));
create policy "own shop" on public.sales for select to authenticated
  using (private.can_use_shop(shop_id));
create policy "own shop" on public.sale_items for select to authenticated
  using (private.can_see_sale(sale_id));
create policy "own shop" on public.payments for select to authenticated
  using (private.can_use_shop(shop_id));
create policy "own shop" on public.customer_dues for select to authenticated
  using (private.can_use_shop(shop_id));

-- Owner only: anything that shows what stock cost
create policy "owner only" on public.product_costs for select to authenticated
  using (private.owns(business_id));
create policy "owner only" on public.purchases for select to authenticated
  using (private.owns(business_id));
create policy "owner only" on public.purchase_items for select to authenticated
  using (private.owns(business_id));
create policy "owner only" on public.vendor_dues for select to authenticated
  using (private.owns(business_id));
