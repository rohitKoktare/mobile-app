import { formatDay } from './dates.ts';
import { formatRupees } from './money.ts';
import { getText, type Language } from './text.ts';

export type BillMessage = {
  businessName: string;
  shopName: string;
  invoiceNumber: string;
  day: string;
  /** Set for a GST invoice: the shop's GSTIN and the customer's details. */
  gst: {
    gstin: string;
    buyerName: string;
    buyerGstin: string | null;
    taxablePaise: number;
    cgstPaise: number;
    sgstPaise: number;
  } | null;
  lines: { description: string; imei: string | null; hsn: string | null; quantity: number; totalPaise: number }[];
  totalPaise: number;
  gstPaise: number;
  pendingPaise: number;
};

/** A gentle udhaar reminder for WhatsApp. The person presses send. */
export function reminderMessage(
  language: Language,
  bill: { customerName: string; businessName: string; owedPaise: number },
): string {
  const amount = formatRupees(bill.owedPaise);
  return language === 'mr'
    ? `नमस्कार ${bill.customerName}, आपल्याकडे ${amount} बाकी आहेत. कृपया सोयीनुसार लवकर भरावेत. धन्यवाद, ${bill.businessName}`
    : `Hello ${bill.customerName}, you have ${amount} pending. Please pay at your convenience. Thank you, ${bill.businessName}`;
}

/** The bill as a WhatsApp message. *Stars* make WhatsApp show bold text. */
export function billMessage(language: Language, bill: BillMessage): string {
  const t = (key: Parameters<typeof getText>[1]) => getText(language, key);
  const { gst } = bill;
  const text = [
    `*${bill.businessName}*, ${bill.shopName}`,
    gst && `GSTIN: ${gst.gstin}`,
    `${t(gst ? 'msg.invoice' : 'msg.bill')} ${bill.invoiceNumber}`,
    formatDay(bill.day, language),
    gst && `${gst.buyerName}${gst.buyerGstin ? `, GSTIN ${gst.buyerGstin}` : ''}`,
    '',
    ...bill.lines.flatMap((line) => [
      `${line.description} × ${line.quantity}: ${formatRupees(line.totalPaise)}`,
      line.imei && `IMEI ${line.imei}`,
      gst && line.hsn && `HSN ${line.hsn}`,
    ]),
    '',
    gst && `${t('msg.taxable')}: ${formatRupees(gst.taxablePaise)}`,
    gst && `CGST: ${formatRupees(gst.cgstPaise)}`,
    gst && `SGST: ${formatRupees(gst.sgstPaise)}`,
    `*${t('msg.total')}: ${formatRupees(bill.totalPaise)}*`,
    !gst && `${t('bill.includesGst')} ${formatRupees(bill.gstPaise)}`,
    bill.pendingPaise > 0 && `${t('home.pending')}: ${formatRupees(bill.pendingPaise)}`,
    '',
    t('msg.thanks'),
  ];
  return text.filter((line) => typeof line === 'string').join('\n');
}
