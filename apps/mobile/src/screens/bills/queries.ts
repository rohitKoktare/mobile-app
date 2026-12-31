import { todayInIndia, type BillForReturn } from '@shop/shared';

import { supabase } from '@/lib/supabase';

/** The latest 100 bills, or those whose number, mobile, IMEI or credit note number matches what was typed. */
export async function loadBills(shopId: string | null, search: string) {
  const { data } = await supabase
    .rpc('find_bills', { p_shop: shopId ?? undefined, p_text: search.trim() })
    .throwOnError();
  return data;
}

export type BillRow = Awaited<ReturnType<typeof loadBills>>[number];

export async function loadBill(id: string) {
  const { data } = await supabase
    .from('sales')
    .select(
      'id, shop_id, customer_id, financial_year, invoice_number, kind, status, sold_at, buyer_gstin, taxable_paise, ' +
        'cgst_paise, sgst_paise, total_paise, ' +
        'customers(name, phone), shops(name, businesses(name, gstin)), customer_dues(kind, amount_paise), ' +
        'sale_items(id, line_no, description, imei, hsn, quantity, total_paise, unit_id, product_id, unit_price_paise, gst_rate_bp)',
    )
    .eq('id', id)
    .single()
    .throwOnError();
  // The type reader cannot follow a select written over several lines, so the shape is given here.
  const sale = data as unknown as {
    id: string;
    shop_id: string;
    customer_id: string | null;
    financial_year: string;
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
      id: string;
      line_no: number;
      description: string;
      imei: string | null;
      hsn: string | null;
      quantity: number;
      total_paise: number;
      unit_id: string | null;
      product_id: string;
      unit_price_paise: number;
      gst_rate_bp: number;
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

/** The credit notes made on one bill, oldest first. */
export async function loadCreditNotes(saleId: string) {
  const { data } = await supabase
    .from('credit_notes')
    .select(
      'id, note_number, issued_at, reason, total_paise, due_lowered_paise, refund_paise, refund_method, ' +
        'credit_note_items(sale_item_id, quantity)',
    )
    .eq('sale_id', saleId)
    .order('sequence')
    .throwOnError();
  return data as unknown as {
    id: string;
    note_number: string;
    issued_at: string;
    reason: string;
    total_paise: number;
    due_lowered_paise: number;
    refund_paise: number;
    refund_method: 'cash' | 'upi' | 'card' | null;
    credit_note_items: { sale_item_id: string; quantity: number }[];
  }[];
}

export type BillCreditNote = Awaited<ReturnType<typeof loadCreditNotes>>[number];

/** How many pieces of each bill line came back already. */
export function returnedByLine(notes: BillCreditNote[]): Map<string, number> {
  const returned = new Map<string, number>();
  for (const item of notes.flatMap((note) => note.credit_note_items))
    returned.set(item.sale_item_id, (returned.get(item.sale_item_id) ?? 0) + item.quantity);
  return returned;
}

/** Both IMEIs of each phone on a bill, so the phone brought back can be checked before saving. */
export async function loadUnitImeis(unitIds: string[]) {
  const { data } = await supabase.from('unit_imeis').select('unit_id, imei').in('unit_id', unitIds).throwOnError();
  return data;
}

/** The bill in the shape the return and cancel rules need. */
export function billForReturn(bill: FullBill, notes: BillCreditNote[]): BillForReturn {
  const returned = returnedByLine(notes);
  return {
    status: bill.status,
    soldDay: todayInIndia(new Date(bill.sold_at)),
    financialYear: bill.financial_year,
    creditNotes: notes.length,
    lines: bill.sale_items.map((item) => ({
      phone: item.unit_id !== null,
      left: item.quantity - (returned.get(item.id) ?? 0),
    })),
  };
}
