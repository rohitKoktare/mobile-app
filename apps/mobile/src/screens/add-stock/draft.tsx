import { purchaseTotals, todayInIndia, type PurchaseLine } from '@shop/shared';
import { randomUUID } from 'expo-crypto';
import { createContext, use, useState, type PropsWithChildren } from 'react';

import type { PayMethod } from '@/components/payment-section';
import type { BillPhoto } from '@/lib/bill-photo';
import { useShop } from '@/providers/shop';

export type NewProduct = {
  kind: 'phone' | 'accessory';
  name: string;
  variant: string;
  barcode: string | null;
  hsn: string;
  gstRateBp: number;
  pricePaise: number;
  lowStockLimit: number | null;
};

export type Item = {
  productId: string;
  kind: 'phone' | 'accessory';
  title: string;
  hasBarcode: boolean;
  gstRateBp: number;
  /** Set when this product is not in the app yet. */
  newProduct: NewProduct | null;
  /** Accessories only. Phones are counted by their IMEIs. */
  quantity: number;
  /** One entry per phone, with one or two IMEIs. */
  imeis: string[][];
  /** The last phone in the list can still take a second IMEI. */
  imeiOpen: boolean;
  /** For one piece. Null for staff, or when the owner leaves it for later. */
  costPaise: number | null;
};

export type Vendor = { id: string; name: string } | { id: null; name: string; phone: string; gstin: string };

export type Draft = {
  /** Made here, so saving again after a lost connection cannot add the stock twice. */
  id: string;
  shopId: string | null;
  kind: 'vendor_bill' | 'opening';
  vendor: Vendor | null;
  billNumber: string;
  billDate: string;
  withGst: boolean;
  photo: BillPhoto | null;
  items: Item[];
  paid: string;
  method: PayMethod;
};

function emptyDraft(shopId: string | null, kind: Draft['kind'] = 'vendor_bill'): Draft {
  return {
    id: randomUUID(),
    shopId,
    kind,
    vendor: null,
    billNumber: '',
    billDate: todayInIndia(),
    withGst: true,
    photo: null,
    items: [],
    paid: '',
    method: 'cash',
  };
}

export function pieces(item: Item): number {
  return item.kind === 'phone' ? item.imeis.length : item.quantity;
}

function costLines(item: Item & { costPaise: number }): PurchaseLine[] {
  const { costPaise, gstRateBp } = item;
  if (item.kind === 'accessory') return [{ quantity: item.quantity, costPaise, gstRateBp }];
  return item.imeis.map(() => ({ quantity: 1, costPaise, gstRateBp }));
}

/** Null while there is nothing to add up, or a cost is missing. */
export function draftTotals(draft: Draft): { totalPaise: number; taxPaise: number } | null {
  const known = draft.items.filter((item): item is Item & { costPaise: number } => item.costPaise !== null);
  if (draft.items.length === 0 || known.length < draft.items.length) return null;
  return purchaseTotals(known.flatMap(costLines), draft.kind === 'vendor_bill' && draft.withGst);
}

type DraftValue = {
  draft: Draft;
  change: (changes: Partial<Draft>) => void;
  /** The item being added or changed on the item and IMEI screens. */
  current: Item | null;
  openItem: (item: Item) => void;
  changeItem: (change: (item: Item) => Item) => void;
  keepItem: (item: Item) => void;
  removeItem: (productId: string) => void;
  startAgain: () => void;
};

const DraftContext = createContext<DraftValue | null>(null);

export function DraftProvider({ children }: PropsWithChildren) {
  const { shopId } = useShop();
  const [draft, setDraft] = useState(() => emptyDraft(shopId));
  const [current, setCurrent] = useState<Item | null>(null);

  const value: DraftValue = {
    draft,
    change: (changes) => setDraft((old) => ({ ...old, ...changes })),
    current,
    openItem: setCurrent,
    changeItem: (change) => setCurrent((old) => (old ? change(old) : old)),
    keepItem: (item) =>
      setDraft((old) => {
        const known = old.items.some((other) => other.productId === item.productId);
        return {
          ...old,
          items: known
            ? old.items.map((other) => (other.productId === item.productId ? item : other))
            : [...old.items, item],
        };
      }),
    removeItem: (productId) =>
      setDraft((old) => ({ ...old, items: old.items.filter((item) => item.productId !== productId) })),
    startAgain: () => setDraft((old) => emptyDraft(old.shopId, old.kind)),
  };
  return <DraftContext value={value}>{children}</DraftContext>;
}

export function useDraft(): DraftValue {
  const value = use(DraftContext);
  if (!value) throw new Error('useDraft needs DraftProvider');
  return value;
}
