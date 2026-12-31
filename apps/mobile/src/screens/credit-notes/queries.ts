import { supabase } from '@/lib/supabase';

export async function loadCreditNote(id: string) {
  const { data } = await supabase
    .from('credit_notes')
    .select(
      'id, sale_id, note_number, issued_at, reason, taxable_paise, cgst_paise, sgst_paise, total_paise, ' +
        'due_lowered_paise, refund_paise, refund_method, ' +
        'credit_note_items(quantity, imei, total_paise, sale_items!credit_note_items_line_fkey(line_no, description, hsn)), ' +
        'sales!credit_notes_sale_fkey(invoice_number, sold_at, kind, buyer_gstin, customers(name, phone)), ' +
        'shops!credit_notes_shop_fkey(name, businesses(name, gstin))',
    )
    .eq('id', id)
    .single()
    .throwOnError();
  // The type reader cannot follow a select written over several lines, so the shape is given here.
  const note = data as unknown as {
    id: string;
    sale_id: string;
    note_number: string;
    issued_at: string;
    reason: 'faulty' | 'not_wanted' | 'wrong_item' | 'other';
    taxable_paise: number;
    cgst_paise: number;
    sgst_paise: number;
    total_paise: number;
    due_lowered_paise: number;
    refund_paise: number;
    refund_method: 'cash' | 'upi' | 'card' | null;
    credit_note_items: {
      quantity: number;
      imei: string | null;
      total_paise: number;
      sale_items: { line_no: number; description: string; hsn: string | null };
    }[];
    sales: {
      invoice_number: string;
      sold_at: string;
      kind: 'simple' | 'gst';
      buyer_gstin: string | null;
      customers: { name: string; phone: string | null } | null;
    };
    shops: { name: string; businesses: { name: string; gstin: string | null } };
  };
  note.credit_note_items.sort((a, b) => a.sale_items.line_no - b.sale_items.line_no);
  return note;
}

export type FullCreditNote = Awaited<ReturnType<typeof loadCreditNote>>;
