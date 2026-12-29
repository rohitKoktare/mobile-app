import { formatDay, formatRupees, todayInIndia } from '@shop/shared';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { LoadProblem } from '@/components/load-problem';
import { Screen } from '@/components/screen';
import { SummaryRow } from '@/components/summary-row';
import { useLanguage } from '@/providers/language';
import { useShop } from '@/providers/shop';
import { loadBills } from '@/screens/bills/queries';
import { useColors } from '@/theme';

/** The latest 100 bills, newest first. */
export function Bills() {
  const { t, language } = useLanguage();
  const { shopId } = useShop();
  const colors = useColors();
  const bills = useQuery({ queryKey: ['sales', 'list', shopId], queryFn: () => loadBills(shopId) });
  return (
    <Screen title={t('bills.title')} closeLabel={t('common.back')} onClose={() => router.back()}>
      {bills.isPending && <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />}
      {bills.isError && !bills.data && <LoadProblem error={bills.error} onRetry={() => void bills.refetch()} />}
      {bills.data?.length === 0 && <AppText color="textMuted">{t('bills.none')}</AppText>}
      <View>
        {bills.data?.map((bill) => (
          <SummaryRow
            key={bill.id}
            title={bill.customers?.name ?? t('bills.walkIn')}
            hint={[
              bill.status === 'cancelled' ? t('bill.cancelled') : null,
              bill.invoice_number,
              formatDay(todayInIndia(new Date(bill.sold_at)), language),
              shopId ? null : bill.shops?.name,
            ]
              .filter(Boolean)
              .join(', ')}
            value={formatRupees(bill.total_paise)}
            alert={bill.status === 'cancelled'}
            onPress={() => router.push({ pathname: '/bills/[id]', params: { id: bill.id } })}
          />
        ))}
      </View>
    </Screen>
  );
}
