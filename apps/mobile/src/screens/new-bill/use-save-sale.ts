import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';
import { billTotals, customerNumber, type Bill } from '@/screens/new-bill/draft';
import { readPayments } from '@/screens/new-bill/payments';

export type SavedSale = { saleId: string; invoiceNumber: string; totalPaise: number };

export function useSaveSale() {
  const queryClient = useQueryClient();
  return useMutation({
    networkMode: 'always',
    mutationFn: async (bill: Bill): Promise<SavedSale> => {
      const { totalPaise } = billTotals(bill);
      const number = customerNumber(bill);
      const gst = bill.kind === 'gst';
      const { data } = await supabase
        .rpc('create_sale', {
          p: {
            id: bill.id,
            shopId: bill.shopId,
            kind: bill.kind,
            customer: number
              ? { phone: number, name: bill.name.trim(), gstin: gst ? bill.gstin : '', address: gst ? bill.address : '' }
              : null,
            totalPaise,
            items: bill.lines.map((line) => ({
              productId: line.productId,
              unitId: line.unitId,
              quantity: line.quantity,
              unitPricePaise: line.pricePaise,
            })),
            payments: readPayments(bill, totalPaise).payments,
          },
        })
        .throwOnError();
      return data as SavedSale;
    },
    // Stock, money and dues all changed, so every screen reads again.
    onSuccess: () => queryClient.invalidateQueries(),
  });
}
