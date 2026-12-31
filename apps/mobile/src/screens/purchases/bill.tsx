import { formatDay, formatRupees } from '@shop/shared';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { LoadProblem } from '@/components/load-problem';
import { Screen } from '@/components/screen';
import { SummaryRow } from '@/components/summary-row';
import { useLanguage } from '@/providers/language';
import { loadPurchase } from '@/screens/purchase-costs/queries';
import { StoredBillPhoto } from '@/screens/purchases/stored-photo';
import { space, useColors } from '@/theme';

/** One costed vendor bill, read-only, with its photo. Owner only: it shows what the stock cost. */
export function PurchaseBill({ id }: { id: string }) {
  const { t, count, language } = useLanguage();
  const colors = useColors();
  const purchase = useQuery({ queryKey: ['purchases', id], queryFn: () => loadPurchase(id) });
  const bill = purchase.data;

  const header = { title: t('ven.bill'), closeLabel: t('common.back'), onClose: () => router.back() };
  if (!bill) {
    return (
      <Screen {...header}>
        {purchase.isError ? (
          <LoadProblem error={purchase.error} onRetry={() => void purchase.refetch()} />
        ) : (
          <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />
        )}
      </Screen>
    );
  }

  // Phones are stored one by one, so the same product is shown once with its count.
  const lines = [...new Map(bill.purchase_items.map((item) => [item.product_id, item])).values()].map((item) => {
    const same = bill.purchase_items.filter((other) => other.product_id === item.product_id);
    const pieces = same.reduce((sum, other) => sum + other.quantity, 0);
    return {
      id: item.product_id,
      title: [item.products.name, item.products.variant].filter(Boolean).join(', '),
      hint: item.cost_paise === null ? count(pieces, 'pieces') : `${pieces} × ${formatRupees(item.cost_paise)}`,
      amount: item.cost_paise === null ? '' : formatRupees(item.cost_paise * pieces),
    };
  });

  return (
    <Screen
      {...header}
      title={bill.vendors?.name ?? t('ven.bill')}
      subtitle={[bill.bill_number, formatDay(bill.bill_date, language)].filter(Boolean).join(', ')}>
      <StoredBillPhoto purchaseId={bill.id} path={bill.photo_path} />
      <View style={[styles.items, { borderTopColor: colors.line }]}>
        <AppText variant="label" color="textMuted">
          {t('stock.items')}
        </AppText>
        {lines.map((line) => (
          <SummaryRow key={line.id} title={line.title} hint={line.hint} value={line.amount} />
        ))}
      </View>
      {bill.total_paise !== null && (
        <View accessible style={styles.total}>
          <AppText style={styles.label}>
            {bill.tax_paise > 0 ? `${t('stock.totalWithGst')} ${formatRupees(bill.tax_paise)}` : t('stock.total')}
          </AppText>
          <AppText variant="amount" style={styles.value}>
            {formatRupees(bill.total_paise)}
          </AppText>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  items: { borderTopWidth: 1, paddingTop: space.m, gap: space.xs },
  total: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.m },
  label: { flexShrink: 1 },
  value: { flexShrink: 0, fontVariant: ['tabular-nums'] },
});
