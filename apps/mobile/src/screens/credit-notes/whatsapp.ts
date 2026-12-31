import { creditNoteMessage, todayInIndia, type Language } from '@shop/shared';
import { Linking } from 'react-native';

import type { FullCreditNote } from '@/screens/credit-notes/queries';

/** Opens WhatsApp with the credit note written out. The person presses send. */
export function openCreditNoteWhatsApp(note: FullCreditNote, language: Language): Promise<unknown> {
  const { sales: bill } = note;
  const message = creditNoteMessage(language, {
    businessName: note.shops.businesses.name,
    shopName: note.shops.name,
    gstin: note.shops.businesses.gstin,
    noteNumber: note.note_number,
    day: todayInIndia(new Date(note.issued_at)),
    againstNumber: bill.invoice_number,
    againstDay: todayInIndia(new Date(bill.sold_at)),
    buyer: bill.kind === 'gst' && bill.customers ? { name: bill.customers.name, gstin: bill.buyer_gstin } : null,
    lines: note.credit_note_items.map((item) => ({
      description: item.sale_items.description,
      imei: item.imei,
      hsn: item.sale_items.hsn,
      quantity: item.quantity,
      totalPaise: item.total_paise,
    })),
    taxablePaise: note.taxable_paise,
    cgstPaise: note.cgst_paise,
    sgstPaise: note.sgst_paise,
    totalPaise: note.total_paise,
    dueLoweredPaise: note.due_lowered_paise,
    refundPaise: note.refund_paise,
    refundMethod: note.refund_method,
  });
  const to = bill.customers?.phone ? `91${bill.customers.phone.slice(-10)}` : '';
  return Linking.openURL(`https://wa.me/${to}?text=${encodeURIComponent(message)}`);
}
