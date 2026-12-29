import { isImei, type TextKey } from '@shop/shared';

import { supabase } from '@/lib/supabase';

/** Why an IMEI cannot be added, or null when it can. The database checks again when saving. */
export async function findImeiProblem(code: string, listed: string[][]): Promise<TextKey | null> {
  if (!isImei(code)) return 'imei.notImei';
  if (listed.some((phone) => phone.includes(code))) return 'imei.repeated';
  const { data } = await supabase.from('unit_imeis').select('imei').eq('imei', code).maybeSingle().throwOnError();
  return data ? 'imei.inStock' : null;
}
