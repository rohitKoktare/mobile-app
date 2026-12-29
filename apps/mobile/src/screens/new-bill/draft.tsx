import { saleTotals, toMobileNumber, type TextKey } from '@shop/shared';
import { randomUUID } from 'expo-crypto';
import { createContext, use, useRef, useState, type PropsWithChildren } from 'react';

import { supabase } from '@/lib/supabase';
import { useShop } from '@/providers/shop';

export async function findForSale(shopId: string, text: string) {
  return (await supabase.rpc('find_for_sale', { p_shop: shopId, p_text: text }).throwOnError()).data;
}

export type Sellable = Awaited<ReturnType<typeof findForSale>>[number];

export type Line = {
  /** The phone's unit, or the accessory's product. */
  key: string;
  productId: string;
  unitId: string | null;
  title: string;
  imei: string | null;
  quantity: number;
  inStock: number;
  pricePaise: number;
  usualPricePaise: number;
  gstRateBp: number;
};

export type Bill = {
  /** Made here, so saving again after a lost connection cannot bill twice. */
  id: string;
  shopId: string | null;
  lines: Line[];
  kind: 'simple' | 'gst';
  mobile: string;
  name: string;
  gstin: string;
  address: string;
  cash: string;
  upi: string;
  card: string;
};

function emptyBill(shopId: string | null): Bill {
  return { id: randomUUID(), shopId, lines: [], kind: 'simple', mobile: '', name: '', gstin: '', address: '', cash: '', upi: '', card: '' };
}

export function billTotals(bill: Bill) {
  return saleTotals(bill.lines);
}

export function customerNumber(bill: Bill): string | null {
  return toMobileNumber(bill.mobile);
}

type BillValue = {
  bill: Bill;
  change: (changes: Partial<Bill>) => void;
  /** Puts a scanned or chosen item on the bill and says what happened. */
  add: (found: Sellable) => TextKey;
  changeLine: (line: Line) => void;
  removeLine: (key: string) => void;
  startAgain: () => void;
};

const BillContext = createContext<BillValue | null>(null);

export function BillProvider({ children }: PropsWithChildren) {
  const { shopId, member } = useShop();
  const [bill, setBill] = useState(() => emptyBill(shopId ?? member?.shops[0]?.id ?? null));
  // Scans arrive faster than the screen redraws, so the newest bill is also kept here.
  const latest = useRef(bill);
  const update = (next: (old: Bill) => Bill) => {
    latest.current = next(latest.current);
    setBill(latest.current);
  };
  const setLines = (lines: (old: Line[]) => Line[]) => update((old) => ({ ...old, lines: lines(old.lines) }));

  const add = (found: Sellable): TextKey => {
    if (found.status === 'sold') return 'bill.sold';
    if (found.status === 'other_shop') return 'bill.otherShop';
    if (found.status === 'none') return 'bill.noStock';
    const key = found.unit_id ?? found.product_id;
    const listed = latest.current.lines.find((line) => line.key === key);
    if (listed) {
      if (found.unit_id) return 'bill.alreadyOn';
      if (listed.quantity >= found.in_stock) return 'bill.noMore';
      setLines((lines) => lines.map((line) => (line.key === key ? { ...line, quantity: line.quantity + 1 } : line)));
      return 'bill.added';
    }
    setLines((lines) => [
      ...lines,
      {
        key,
        productId: found.product_id,
        unitId: found.unit_id,
        title: [found.name, found.variant].filter(Boolean).join(', '),
        imei: found.imei,
        quantity: 1,
        inStock: found.in_stock,
        pricePaise: found.price_paise,
        usualPricePaise: found.price_paise,
        gstRateBp: found.gst_rate_bp,
      },
    ]);
    return 'bill.added';
  };

  const value: BillValue = {
    bill,
    change: (changes) =>
      update((old) => {
        const next = { ...old, ...changes };
        // Staff may not discount a GST invoice, so switching to one puts prices back to usual.
        if (changes.kind === 'gst' && member?.role !== 'owner') {
          next.lines = next.lines.map((line) => ({ ...line, pricePaise: line.usualPricePaise }));
        }
        return next;
      }),
    add,
    changeLine: (changed) => setLines((lines) => lines.map((line) => (line.key === changed.key ? changed : line))),
    removeLine: (key) => setLines((lines) => lines.filter((line) => line.key !== key)),
    startAgain: () => update((old) => emptyBill(old.shopId)),
  };
  return <BillContext value={value}>{children}</BillContext>;
}

export function useBill(): BillValue {
  const value = use(BillContext);
  if (!value) throw new Error('useBill needs BillProvider');
  return value;
}
