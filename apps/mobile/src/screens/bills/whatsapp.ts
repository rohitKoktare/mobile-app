import { billMessage, todayInIndia, type Language } from '@shop/shared';
import { Linking } from 'react-native';

import { pendingPaise, type FullBill } from '@/screens/bills/queries';

/** Opens WhatsApp with the bill written out. The person presses send. */
export function openWhatsApp(bill: FullBill, language: Language): Promise<unknown> {
  const message = billMessage(language, {
    businessName: bill.shops.businesses.name,
    shopName: bill.shops.name,
    invoiceNumber: bill.invoice_number,
    day: todayInIndia(new Date(bill.sold_at)),
    gst:
      bill.kind === 'gst'
        ? {
            gstin: bill.shops.businesses.gstin ?? '',
            buyerName: bill.customers?.name ?? '',
            buyerGstin: bill.buyer_gstin,
            taxablePaise: bill.taxable_paise,
            cgstPaise: bill.cgst_paise,
            sgstPaise: bill.sgst_paise,
          }
        : null,
    lines: bill.sale_items.map((item) => ({ ...item, totalPaise: item.total_paise })),
    totalPaise: bill.total_paise,
    gstPaise: bill.cgst_paise + bill.sgst_paise,
    pendingPaise: pendingPaise(bill),
  });
  const to = bill.customers?.phone ? `91${bill.customers.phone.slice(-10)}` : '';
  return Linking.openURL(`https://wa.me/${to}?text=${encodeURIComponent(message)}`);
}
