import { supabase } from '@/lib/supabase';

/** The customer list for a shop (or all shops): those who owe money first. */
export async function loadCustomers(shopId: string | null, search: string) {
  const { data } = await supabase
    .rpc('customers_overview', { p_shop: shopId ?? undefined, p_search: search })
    .throwOnError();
  return data;
}

export type CustomerRow = Awaited<ReturnType<typeof loadCustomers>>[number];

export async function loadCustomer(id: string) {
  const { data } = await supabase
    .from('customers')
    .select('id, name, phone, gstin, businesses(name)')
    .eq('id', id)
    .single()
    .throwOnError();
  return data;
}

/** What this customer owes the shop in view (or all shops), and the date of the oldest unpaid due. */
export async function loadBalance(id: string, shopId: string | null) {
  let query = supabase.from('customer_dues').select('amount_paise, made_at').eq('customer_id', id);
  if (shopId) query = query.eq('shop_id', shopId);
  const { data } = await query.throwOnError();
  const owedPaise = data.reduce((sum, due) => sum + due.amount_paise, 0);
  const oldest = data
    .filter((due) => due.amount_paise > 0)
    .reduce<string | null>((old, due) => (old === null || due.made_at < old ? due.made_at : old), null);
  return { owedPaise, oldestAt: owedPaise > 0 ? oldest : null };
}

export async function loadLedger(id: string, shopId: string | null) {
  const { data } = await supabase
    .rpc('customer_ledger', { p_customer: id, p_shop: shopId ?? undefined })
    .throwOnError();
  return data;
}

export type LedgerRow = Awaited<ReturnType<typeof loadLedger>>[number];
