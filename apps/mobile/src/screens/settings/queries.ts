import { supabase } from '@/lib/supabase';

/** The business the signed-in person belongs to. The access rules return only their own. */
export async function loadBusiness() {
  const { data } = await supabase.from('businesses').select('id, name, gstin').single().throwOnError();
  return data;
}

/** Every shop in the business, for the settings list. */
export async function loadSettingsShops() {
  const { data } = await supabase
    .from('shops')
    .select('id, name, invoice_code, address, phone')
    .eq('active', true)
    .order('name')
    .throwOnError();
  return data;
}

export type SettingsShop = Awaited<ReturnType<typeof loadSettingsShops>>[number];

export async function loadSettingsShop(id: string) {
  const { data } = await supabase
    .from('shops')
    .select('id, name, invoice_code, address, phone')
    .eq('id', id)
    .single()
    .throwOnError();
  return data;
}
