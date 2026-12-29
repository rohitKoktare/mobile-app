-- Businesses, shops, staff, products, stock, vendors, customers, sales and dues.
-- Money is whole paise. Prices to customers include tax.

create schema if not exists private;

create type public.staff_role as enum ('owner', 'staff');
create type public.product_kind as enum ('phone', 'accessory');
create type public.unit_status as enum ('in_stock', 'sold', 'returned_to_vendor', 'in_transit');
create type public.movement_reason as enum
  ('opening', 'purchase', 'sale', 'sale_cancelled', 'customer_return', 'vendor_return',
   'transfer_out', 'transfer_in', 'repair_use', 'correction');
create type public.bill_kind as enum ('simple', 'gst');
create type public.sale_status as enum ('done', 'cancelled');
create type public.payment_method as enum ('cash', 'upi', 'card');
create type public.due_kind as enum ('opening', 'bill', 'payment', 'cancelled', 'correction');

-- Business, shops, staff ------------------------------------------------------

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null check (name <> ''),
  gstin text check (gstin ~ '^[0-9]{2}[A-Z0-9]{13}$'),
  created_at timestamptz not null default now()
);

create table public.shops (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses,
  name text not null check (name <> ''),
  -- Goes at the front of every invoice number, so two shops can never share one.
  invoice_code text not null check (invoice_code ~ '^[A-Z0-9]{1,4}$'),
  address text,
  phone text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (business_id, invoice_code),
  unique (id, business_id)
);

create table public.staff (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses,
  user_id uuid not null unique references auth.users,
  role public.staff_role not null,
  shop_id uuid,
  name text not null check (name <> ''),
  phone text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (id, business_id),
  foreign key (shop_id, business_id) references public.shops (id, business_id),
  check (role = 'owner' or shop_id is not null)
);

-- Products --------------------------------------------------------------------

create table public.products (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses,
  kind public.product_kind not null,
  brand text,
  name text not null check (name <> ''),
  variant text,
  sku text not null,
  barcode text,
  hsn text,
  gst_rate_bp integer not null check (gst_rate_bp between 0 and 10000), -- 1800 = 18%
  price_paise bigint not null check (price_paise >= 0),
  low_stock_limit integer check (low_stock_limit >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (business_id, sku),
  unique (business_id, barcode),
  unique (id, business_id)
);

-- Kept apart from products so that staff can read products but not cost.
create table public.product_costs (
  product_id uuid primary key,
  business_id uuid not null,
  last_cost_paise bigint not null check (last_cost_paise >= 0),
  updated_at timestamptz not null default now(),
  foreign key (product_id, business_id) references public.products (id, business_id)
);

-- Vendors and their bills -----------------------------------------------------

create table public.vendors (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses,
  name text not null check (name <> ''),
  phone text,
  gstin text check (gstin ~ '^[0-9]{2}[A-Z0-9]{13}$'),
  address text,
  created_at timestamptz not null default now(),
  unique (id, business_id)
);

create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null,
  shop_id uuid not null,
  vendor_id uuid not null,
  bill_number text,
  bill_date date not null,
  total_paise bigint not null check (total_paise >= 0),
  tax_paise bigint not null default 0 check (tax_paise >= 0),
  photo_path text,
  created_by uuid,
  created_at timestamptz not null default now(),
  unique (id, business_id),
  unique (vendor_id, bill_number),
  foreign key (shop_id, business_id) references public.shops (id, business_id),
  foreign key (vendor_id, business_id) references public.vendors (id, business_id),
  foreign key (created_by, business_id) references public.staff (id, business_id)
);

-- Stock -----------------------------------------------------------------------

-- One row per phone, for its whole life. A phone that comes back reuses its row.
create table public.stock_units (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null,
  shop_id uuid not null,
  product_id uuid not null,
  status public.unit_status not null default 'in_stock',
  created_at timestamptz not null default now(),
  unique (id, business_id),
  foreign key (shop_id, business_id) references public.shops (id, business_id),
  foreign key (product_id, business_id) references public.products (id, business_id)
);

-- Dual SIM phones have two rows here, so either IMEI finds the phone and no IMEI is used twice.
create table public.unit_imeis (
  business_id uuid not null,
  imei text not null check (imei ~ '^[0-9]{15}$'),
  unit_id uuid not null,
  slot smallint not null check (slot in (1, 2)),
  primary key (business_id, imei),
  unique (unit_id, slot),
  foreign key (unit_id, business_id) references public.stock_units (id, business_id)
);

create table public.purchase_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null,
  purchase_id uuid not null,
  product_id uuid not null,
  unit_id uuid,
  quantity integer not null check (quantity > 0),
  cost_paise bigint not null check (cost_paise >= 0),
  gst_rate_bp integer not null check (gst_rate_bp between 0 and 10000),
  tax_paise bigint not null default 0 check (tax_paise >= 0),
  check (unit_id is null or quantity = 1),
  foreign key (purchase_id, business_id) references public.purchases (id, business_id),
  foreign key (product_id, business_id) references public.products (id, business_id),
  foreign key (unit_id, business_id) references public.stock_units (id, business_id)
);

-- Accessories only. Phones are counted from stock_units.
create table public.stock_levels (
  shop_id uuid not null,
  product_id uuid not null,
  business_id uuid not null,
  quantity integer not null default 0 check (quantity >= 0),
  primary key (shop_id, product_id),
  foreign key (shop_id, business_id) references public.shops (id, business_id),
  foreign key (product_id, business_id) references public.products (id, business_id)
);

-- Customers -------------------------------------------------------------------

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses,
  name text not null check (name <> ''),
  phone text check (phone ~ '^[0-9]{10,15}$'),
  gstin text check (gstin ~ '^[0-9]{2}[A-Z0-9]{13}$'),
  address text,
  -- Promotions may be sent only when this is set.
  promo_consent_at timestamptz,
  created_at timestamptz not null default now(),
  unique (business_id, phone),
  unique (id, business_id)
);

-- Sales -----------------------------------------------------------------------

-- Next invoice number for each shop and financial year. Only the sale function uses it.
create table public.invoice_counters (
  shop_id uuid not null references public.shops,
  financial_year text not null check (financial_year ~ '^[0-9]{4}-[0-9]{2}$'),
  last_number integer not null default 0,
  primary key (shop_id, financial_year)
);

create table public.sales (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null,
  shop_id uuid not null,
  customer_id uuid,
  kind public.bill_kind not null default 'simple',
  status public.sale_status not null default 'done',
  invoice_number text not null,
  financial_year text not null check (financial_year ~ '^[0-9]{4}-[0-9]{2}$'),
  sequence integer not null check (sequence > 0),
  sold_at timestamptz not null default now(),
  sold_by uuid,
  buyer_gstin text check (buyer_gstin ~ '^[0-9]{2}[A-Z0-9]{13}$'),
  discount_paise bigint not null default 0 check (discount_paise >= 0),
  taxable_paise bigint not null check (taxable_paise >= 0),
  cgst_paise bigint not null default 0 check (cgst_paise >= 0),
  sgst_paise bigint not null default 0 check (sgst_paise >= 0),
  igst_paise bigint not null default 0 check (igst_paise >= 0),
  total_paise bigint not null check (total_paise >= 0),
  -- Goes in the WhatsApp bill link. Long and random so that it cannot be guessed.
  link_token text not null unique
    default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  cancelled_at timestamptz,
  cancelled_by uuid,
  cancel_reason text,
  unique (id, business_id),
  unique (shop_id, financial_year, sequence),
  unique (business_id, financial_year, invoice_number),
  foreign key (shop_id, business_id) references public.shops (id, business_id),
  foreign key (customer_id, business_id) references public.customers (id, business_id),
  foreign key (sold_by, business_id) references public.staff (id, business_id),
  foreign key (cancelled_by, business_id) references public.staff (id, business_id),
  check (total_paise = taxable_paise + cgst_paise + sgst_paise + igst_paise),
  check ((status = 'cancelled') = (cancelled_at is not null))
);
create index sales_shop_day on public.sales (shop_id, sold_at);

create table public.sale_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null,
  sale_id uuid not null,
  product_id uuid not null,
  unit_id uuid,
  description text not null,
  hsn text,
  quantity integer not null check (quantity > 0),
  unit_price_paise bigint not null check (unit_price_paise >= 0),
  gst_rate_bp integer not null check (gst_rate_bp between 0 and 10000),
  taxable_paise bigint not null check (taxable_paise >= 0),
  tax_paise bigint not null check (tax_paise >= 0),
  total_paise bigint not null check (total_paise >= 0),
  check (unit_id is null or quantity = 1),
  foreign key (sale_id, business_id) references public.sales (id, business_id),
  foreign key (product_id, business_id) references public.products (id, business_id),
  foreign key (unit_id, business_id) references public.stock_units (id, business_id)
);
create index sale_items_sale on public.sale_items (sale_id);

create table public.stock_movements (
  id bigint generated always as identity primary key,
  business_id uuid not null,
  shop_id uuid not null,
  product_id uuid not null,
  unit_id uuid,
  change integer not null check (change <> 0),
  reason public.movement_reason not null,
  sale_id uuid,
  purchase_id uuid,
  made_by uuid,
  made_at timestamptz not null default now(),
  foreign key (shop_id, business_id) references public.shops (id, business_id),
  foreign key (product_id, business_id) references public.products (id, business_id),
  foreign key (unit_id, business_id) references public.stock_units (id, business_id),
  foreign key (sale_id, business_id) references public.sales (id, business_id),
  foreign key (purchase_id, business_id) references public.purchases (id, business_id),
  foreign key (made_by, business_id) references public.staff (id, business_id)
);
create index stock_movements_product on public.stock_movements (product_id, shop_id, made_at);

-- Money in from customers. A refund is a negative amount.
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null,
  shop_id uuid not null,
  customer_id uuid,
  sale_id uuid, -- set when paid at the time of the sale
  method public.payment_method not null,
  amount_paise bigint not null check (amount_paise <> 0),
  received_at timestamptz not null default now(),
  received_by uuid,
  unique (id, business_id),
  foreign key (shop_id, business_id) references public.shops (id, business_id),
  foreign key (customer_id, business_id) references public.customers (id, business_id),
  foreign key (sale_id, business_id) references public.sales (id, business_id),
  foreign key (received_by, business_id) references public.staff (id, business_id),
  check (sale_id is not null or customer_id is not null)
);
create index payments_sale on public.payments (sale_id);

-- Dues (udhaar). What someone owes is the sum of their rows: a due is plus, a payment is minus.
-- shop_id is the shop that is owed, even when the customer pays at another shop.
create table public.customer_dues (
  id bigint generated always as identity primary key,
  business_id uuid not null,
  shop_id uuid not null,
  customer_id uuid not null,
  kind public.due_kind not null,
  amount_paise bigint not null check (amount_paise <> 0),
  sale_id uuid,
  payment_id uuid,
  note text,
  made_at timestamptz not null default now(),
  foreign key (shop_id, business_id) references public.shops (id, business_id),
  foreign key (customer_id, business_id) references public.customers (id, business_id),
  foreign key (sale_id, business_id) references public.sales (id, business_id),
  foreign key (payment_id, business_id) references public.payments (id, business_id)
);
create index customer_dues_customer on public.customer_dues (customer_id, shop_id);

create table public.vendor_dues (
  id bigint generated always as identity primary key,
  business_id uuid not null,
  shop_id uuid not null,
  vendor_id uuid not null,
  kind public.due_kind not null,
  amount_paise bigint not null check (amount_paise <> 0),
  purchase_id uuid,
  note text,
  made_at timestamptz not null default now(),
  foreign key (shop_id, business_id) references public.shops (id, business_id),
  foreign key (vendor_id, business_id) references public.vendors (id, business_id),
  foreign key (purchase_id, business_id) references public.purchases (id, business_id)
);
create index vendor_dues_vendor on public.vendor_dues (vendor_id, shop_id);

-- Bills are cancelled, never deleted ------------------------------------------

create function private.refuse_delete() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception '% rows are kept for the records and cannot be deleted', tg_table_name;
end;
$$;

create trigger keep_sales before delete on public.sales
  for each row execute function private.refuse_delete();
create trigger keep_sale_items before delete on public.sale_items
  for each row execute function private.refuse_delete();
create trigger keep_payments before delete on public.payments
  for each row execute function private.refuse_delete();
