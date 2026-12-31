import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

export type ReturnReason = 'faulty' | 'not_wanted' | 'wrong_item' | 'other';
export type RefundMethod = 'cash' | 'upi' | 'card';

/** Exactly what create_return gets. Sent again unchanged after a lost answer, so it is saved once. */
export type ReturnPayload = {
  id: string;
  saleId: string;
  reason: ReturnReason;
  items: { saleItemId: string; quantity: number; imei?: string }[];
  totalPaise: number;
  refundPaise: number;
  refundMethod: RefundMethod | null;
};

export type SavedReturn = {
  creditNoteId: string;
  noteNumber: string;
  totalPaise: number;
  dueLoweredPaise: number;
  refundPaise: number;
  refundMethod: RefundMethod | null;
};

export function useSaveReturn() {
  const queryClient = useQueryClient();
  return useMutation({
    networkMode: 'always',
    mutationFn: async (payload: ReturnPayload): Promise<SavedReturn> => {
      const { data } = await supabase.rpc('create_return', { p: payload }).throwOnError();
      return data as SavedReturn;
    },
    // Stock, money, dues and the bill all changed, so every screen reads again.
    onSuccess: () => queryClient.invalidateQueries(),
  });
}
