import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

export function useSaveBusiness() {
  const queryClient = useQueryClient();
  return useMutation({
    networkMode: 'always',
    mutationFn: async (business: { name: string; gstin: string }) => {
      await supabase.rpc('save_business', { p: { name: business.name, gstin: business.gstin } }).throwOnError();
    },
    onSuccess: () => queryClient.invalidateQueries(),
  });
}

export function useSaveShop() {
  const queryClient = useQueryClient();
  return useMutation({
    networkMode: 'always',
    mutationFn: async (shop: { shopId: string; name: string; address: string; phone: string }) => {
      await supabase
        .rpc('save_shop', { p: { shopId: shop.shopId, name: shop.name, address: shop.address, phone: shop.phone } })
        .throwOnError();
    },
    onSuccess: () => queryClient.invalidateQueries(),
  });
}
