import { daysAgo, type Language } from '@shop/shared';

import type { useLanguage } from '@/providers/language';

/** "Owed, oldest 24 days", or just "Owed" when the date is unknown. */
export function vendorNote(
  t: ReturnType<typeof useLanguage>['t'],
  language: Language,
  oldestAt: string | null,
): string {
  const days = oldestAt ? daysAgo(oldestAt) : 0;
  if (days < 1) return t('ven.owed');
  const span = days === 1 ? t('cust.day') : t('cust.days').replace('{n}', String(days));
  return `${t('ven.owed')}, ${t('cust.oldest')} ${span}`;
}
