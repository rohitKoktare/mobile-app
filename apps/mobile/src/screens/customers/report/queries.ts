import { supabase } from '@/lib/supabase';

export async function loadReport(shopId: string | null, from: string, to: string, productId: string | null) {
  const { data } = await supabase
    .rpc('customer_purchase_report', {
      p_from: from,
      p_to: to,
      p_product: productId ?? undefined,
      p_shop: shopId ?? undefined,
    })
    .throwOnError();
  return data;
}

export type ReportRow = Awaited<ReturnType<typeof loadReport>>[number];

export type ProductOption = { id: string; name: string; variant: string | null };

export async function searchProducts(search: string): Promise<ProductOption[]> {
  const wanted = search.trim();
  if (!wanted) return [];
  const { data } = await supabase
    .from('products')
    .select('id, name, variant')
    .eq('active', true)
    .ilike('name', `%${wanted}%`)
    .order('name')
    .limit(8)
    .throwOnError();
  return data;
}
