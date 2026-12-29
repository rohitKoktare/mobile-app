import { supabase } from '@/lib/supabase';

/** Bills staff added that still need their cost. Only the owner can read these. */
export async function loadWaiting() {
  const { data } = await supabase
    .from('purchases')
    .select('id, kind, bill_number, bill_date, shops(name), vendors(name), purchase_items(quantity)')
    .is('total_paise', null)
    .order('created_at')
    .throwOnError();
  return data;
}

export async function loadPurchase(id: string) {
  const { data } = await supabase
    .from('purchases')
    .select(
      'id, kind, bill_number, bill_date, photo_path, total_paise, vendors(name), ' +
        'purchase_items(product_id, quantity, gst_rate_bp, cost_paise, products(name, variant))',
    )
    .eq('id', id)
    .single()
    .throwOnError();
  // The type reader cannot follow a select written over two lines, so the shape is given here.
  return data as unknown as {
    id: string;
    kind: 'vendor_bill' | 'opening';
    bill_number: string | null;
    bill_date: string;
    photo_path: string | null;
    total_paise: number | null;
    vendors: { name: string } | null;
    purchase_items: {
      product_id: string;
      quantity: number;
      gst_rate_bp: number;
      cost_paise: number | null;
      products: { name: string; variant: string | null };
    }[];
  };
}

/** A link to the bill photo that works for an hour. */
export async function loadPhoto(path: string) {
  const { data, error } = await supabase.storage.from('vendor-bills').createSignedUrl(path, 3600);
  if (error) throw error;
  return data.signedUrl;
}
