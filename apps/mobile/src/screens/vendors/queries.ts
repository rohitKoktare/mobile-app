import { supabase } from '@/lib/supabase';

/** Today, or everything since the start of this month. */
export type Period = 'today' | 'month';

export type MoneySummary = {
  salesPaise: number;
  bills: number;
  cashPaise: number;
  digitalPaise: number;
  /** Items taken back: the credit notes made, their total, and how much of it went back as money. */
  returnsPaise: number;
  returns: number;
  paidBackPaise: number;
  /** Paid out to vendors. Null for staff, whom the vendor rules keep out. */
  vendorPaidPaise: number | null;
};

/** Money in and out for the shop in view (or all shops), for today or this month. */
export async function loadMoney(shopId: string | null, period: Period) {
  const { data } = await supabase
    .rpc('money_summary', { p_shop: shopId ?? undefined, p_period: period })
    .throwOnError();
  return data as MoneySummary;
}

/** The vendor list for a shop (or all shops): those owed the most first. Owner only. */
export async function loadVendors(shopId: string | null, search: string) {
  const { data } = await supabase
    .rpc('vendors_overview', { p_shop: shopId ?? undefined, p_search: search })
    .throwOnError();
  return data;
}

export type VendorRow = Awaited<ReturnType<typeof loadVendors>>[number];

export async function loadVendor(id: string) {
  const { data } = await supabase
    .from('vendors')
    .select('id, name, phone')
    .eq('id', id)
    .single()
    .throwOnError();
  return data;
}

/** What this vendor is owed by the shop in view (or all shops), and the date of the oldest unpaid due. */
export async function loadVendorBalance(id: string, shopId: string | null) {
  let query = supabase.from('vendor_dues').select('amount_paise, made_at').eq('vendor_id', id);
  if (shopId) query = query.eq('shop_id', shopId);
  const { data } = await query.throwOnError();
  const owedPaise = data.reduce((sum, due) => sum + due.amount_paise, 0);
  const oldest = data
    .filter((due) => due.amount_paise > 0)
    .reduce<string | null>((old, due) => (old === null || due.made_at < old ? due.made_at : old), null);
  return { owedPaise, oldestAt: owedPaise > 0 ? oldest : null };
}

export async function loadVendorLedger(id: string, shopId: string | null) {
  const { data } = await supabase
    .rpc('vendor_ledger', { p_vendor: id, p_shop: shopId ?? undefined })
    .throwOnError();
  return data;
}

export type VendorLedgerRow = Awaited<ReturnType<typeof loadVendorLedger>>[number];
