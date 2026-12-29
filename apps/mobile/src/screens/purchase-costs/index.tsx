import { formatDay } from '@shop/shared';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { LoadProblem } from '@/components/load-problem';
import { Screen } from '@/components/screen';
import { SummaryRow } from '@/components/summary-row';
import { useLanguage } from '@/providers/language';
import { loadWaiting } from '@/screens/purchase-costs/queries';
import { useColors } from '@/theme';

export function PurchaseCosts() {
  const { t, count, language } = useLanguage();
  const colors = useColors();
  const waiting = useQuery({ queryKey: ['purchases', 'waiting'], queryFn: loadWaiting });
  return (
    <Screen title={t('costs.title')} closeLabel={t('common.back')} onClose={() => router.back()}>
      {waiting.isPending && <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />}
      {waiting.isError && !waiting.data && (
        <LoadProblem error={waiting.error} onRetry={() => void waiting.refetch()} />
      )}
      {waiting.data?.length === 0 && <AppText color="textMuted">{t('costs.none')}</AppText>}
      <View>
        {waiting.data?.map((bill) => (
          <SummaryRow
            key={bill.id}
            title={bill.vendors?.name ?? t('stock.opening')}
            hint={[bill.bill_number, formatDay(bill.bill_date, language), bill.shops?.name].filter(Boolean).join(', ')}
            value={count(bill.purchase_items.reduce((sum, item) => sum + item.quantity, 0), 'pieces')}
            onPress={() => router.push(`/purchase-costs/${bill.id}`)}
          />
        ))}
      </View>
    </Screen>
  );
}
