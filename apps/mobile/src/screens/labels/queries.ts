import { supabase } from '@/lib/supabase';

/** What a label needs. Holds no cost, so staff may read it. */
export type LabelProduct = { id: string; name: string; variant: string | null; sku: string; price_paise: number };

/** One request per this many ids keeps the request short enough for the server (about 210 ids is too many). */
const BATCH = 100;

/** The products whose labels are being made, in the order given. Ids of other businesses are not returned. */
export async function loadLabelProducts(ids: string[]): Promise<LabelProduct[]> {
  const parts: string[][] = [];
  for (let start = 0; start < ids.length; start += BATCH) parts.push(ids.slice(start, start + BATCH));
  const found = (
    await Promise.all(
      parts.map(
        async (part) =>
          (await supabase.from('products').select('id, name, variant, sku, price_paise').in('id', part).throwOnError()).data,
      ),
    )
  ).flat();
  return ids.map((id) => found.find((product) => product.id === id)).filter((product) => product !== undefined);
}

/** Products to add: a scanned or typed code, or words from the brand, name, variant or code, as in Add stock. */
export async function searchLabelProducts(search: string): Promise<LabelProduct[]> {
  const { data } = await supabase.rpc('find_products', { p_text: search }).throwOnError();
  return data.slice(0, 8).map(({ id, name, variant, sku, price_paise }) => ({ id, name, variant, sku, price_paise }));
}

/** The business name printed small on every label. */
export async function loadBusinessName() {
  const { data } = await supabase.from('businesses').select('name').single().throwOnError();
  return data.name;
}
