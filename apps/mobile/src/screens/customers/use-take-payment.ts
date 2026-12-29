import { useMutation, useQueryClient } from '@tanstack/react-query';
import { randomUUID } from 'expo-crypto';

import { supabase } from '@/lib/supabase';

export type NewPayment = {
  customerId: string;
  shopId: string | null;
  amountPaise: number;
  method: 'cash' | 'upi' | 'card';
};

export function useTakePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    networkMode: 'always',
    // Made once, so a repeat after a lost answer carries the same id and is recorded once.
    mutationFn: async ({ id, ...payment }: NewPayment & { id: string }) => {
      await supabase
        .rpc('take_payment', {
          p: {
            id,
            customerId: payment.customerId,
            shopId: payment.shopId,
            amountPaise: payment.amountPaise,
            method: payment.method,
          },
        })
        .throwOnError();
    },
    // Balances, the history and Home all change.
    onSuccess: () => queryClient.invalidateQueries(),
  });
}

export function newPaymentId(): string {
  return randomUUID();
}
