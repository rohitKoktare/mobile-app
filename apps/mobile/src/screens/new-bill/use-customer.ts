import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

async function loadCustomer(mobile: string) {
  const { data } = await supabase
    .from('customers')
    .select('id, name, gstin, address, customer_dues(amount_paise)')
    .eq('phone', mobile)
    .maybeSingle()
    .throwOnError();
  if (!data) return null;
  const { customer_dues: dues, ...customer } = data;
  // Staff only see what is owed to their own shop.
  return { ...customer, owesPaise: dues.reduce((sum, due) => sum + due.amount_paise, 0) };
}

/** undefined while looking, null for a number that is not in the app yet. */
export function useCustomer(mobile: string | null) {
  return useQuery({
    queryKey: ['customers', 'mobile', mobile],
    queryFn: () => loadCustomer(mobile!),
    enabled: mobile !== null,
  });
}
