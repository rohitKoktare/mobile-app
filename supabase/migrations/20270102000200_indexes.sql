-- Indexes for the lookups the screens make most, so they stay quick as bills and payments pile up.
create index customer_dues_sale_idx on public.customer_dues (sale_id) where sale_id is not null;
create index payments_customer_idx on public.payments (customer_id, received_at);
create index sales_customer_idx on public.sales (customer_id, sold_at) where customer_id is not null;
create index stock_units_product_idx on public.stock_units (product_id, shop_id, status);
create index vendor_payments_vendor_idx on public.vendor_payments (vendor_id);
