import { daysAgo, type Language } from '@shop/shared';

import type { useLanguage } from '@/providers/language';

/** "Pending, oldest 24 days", or just "Pending" when the date is unknown. */
export function pendingNote(
  t: ReturnType<typeof useLanguage>['t'],
  language: Language,
  oldestAt: string | null,
): string {
  const days = oldestAt ? daysAgo(oldestAt) : 0;
  // Within a day there is no useful "oldest" to show.
  if (days < 1) return t('cust.pending');
  const span = days === 1 ? t('cust.day') : t('cust.days').replace('{n}', String(days));
  return `${t('cust.pending')}, ${t('cust.oldest')} ${span}`;
}
