import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

/** What the home_summary database function returns. Vendor amounts are null for staff. */
export type HomeSummary = {
  soldPaise: number;
  bills: number;
  cashPaise: number;
  upiCardPaise: number;
  pendingPaise: number;
  customersOwePaise: number;
  customersOwing: number;
  vendorsOwedPaise: number | null;
  vendorsOwed: number | null;
  lowStock: number;
  /** Bills staff added that still need a cost. Null for staff. */
  costsWaiting: number | null;
  /** Credit notes made today, and their total. Sold today stays about today's bills. */
  returnsPaise: number;
  returns: number;
};

export function useHomeSummary(shopId: string | null, ready: boolean) {
  return useQuery({
    queryKey: ['home', shopId],
    enabled: ready,
    queryFn: async () => {
      const { data } = await supabase.rpc('home_summary', shopId ? { p_shop: shopId } : {}).throwOnError();
      return data as HomeSummary;
    },
  });
}
