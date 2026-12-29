import { supabase } from '@/lib/supabase';

export async function loadBills(shopId: string | null) {
  let query = supabase
    .from('sales')
    .select('id, invoice_number, sold_at, status, total_paise, customers(name), shops(name)')
    .order('sold_at', { ascending: false })
    .limit(100);
  if (shopId) query = query.eq('shop_id', shopId);
  return (await query.throwOnError()).data;
}

export async function loadBill(id: string) {
  const { data } = await supabase
    .from('sales')
    .select(
      'id, invoice_number, kind, status, sold_at, buyer_gstin, taxable_paise, cgst_paise, sgst_paise, total_paise, ' +
        'customers(name, phone), shops(name, businesses(name, gstin)), customer_dues(kind, amount_paise), ' +
        'sale_items(line_no, description, imei, hsn, quantity, total_paise)',
    )
    .eq('id', id)
    .single()
    .throwOnError();
  // The type reader cannot follow a select written over several lines, so the shape is given here.
  const sale = data as unknown as {
    id: string;
    invoice_number: string;
    kind: 'simple' | 'gst';
    status: 'done' | 'cancelled';
    sold_at: string;
    buyer_gstin: string | null;
    taxable_paise: number;
    cgst_paise: number;
    sgst_paise: number;
    total_paise: number;
    customers: { name: string; phone: string | null } | null;
    shops: { name: string; businesses: { name: string; gstin: string | null } };
    customer_dues: { kind: string; amount_paise: number }[];
    sale_items: {
      line_no: number;
      description: string;
      imei: string | null;
      hsn: string | null;
      quantity: number;
      total_paise: number;
    }[];
  };
  sale.sale_items.sort((a, b) => a.line_no - b.line_no);
  return sale;
}

export type FullBill = Awaited<ReturnType<typeof loadBill>>;

/** What this bill left unpaid when it was made. */
export function pendingPaise(bill: FullBill): number {
  return bill.customer_dues.filter((due) => due.kind === 'bill').reduce((sum, due) => sum + due.amount_paise, 0);
}
