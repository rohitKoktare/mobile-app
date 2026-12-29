import { supabase } from '@/lib/supabase';

/** Which products to list. 'all' passes an empty filter to the database. */
export type Kind = 'all' | 'phone' | 'accessory';

/** 'name': by kind then name (the usual order). 'low': what needs attention first. */
export type Sort = 'name' | 'low';

/** The stock list for a shop (or all shops): every active product with how many it holds now. */
export async function loadStock(shopId: string | null, kind: Kind, search: string, sort: Sort) {
  const { data } = await supabase
    .rpc('stock_overview', {
      p_shop: shopId ?? undefined,
      p_kind: kind === 'all' ? '' : kind,
      p_search: search,
      p_sort: sort,
    })
    .throwOnError();
  return data;
}

export type StockRow = Awaited<ReturnType<typeof loadStock>>[number];

/** The other shops that hold this product, named. Comes back empty when viewing all shops. */
export type Elsewhere = { name: string; qty: number }[];

export type StockItem = {
  id: string;
  kind: 'phone' | 'accessory';
  brand: string | null;
  name: string;
  variant: string | null;
  sku: string;
  barcode: string | null;
  hsn: string | null;
  gstRateBp: number;
  pricePaise: number;
  lowStockLimit: number | null;
  /** The last cost of one piece. Null for staff, whom the cost rule keeps out. */
  costPaise: number | null;
  shops: { name: string; qty: number }[];
  imeis: { imei: string; shop: string }[];
  movements: { at: string; change: number; reason: string; shop: string }[];
};

export async function loadStockItem(id: string, shopId: string | null) {
  const { data } = await supabase.rpc('stock_item', { p_product: id, p_shop: shopId ?? undefined }).throwOnError();
  return data as StockItem;
}
