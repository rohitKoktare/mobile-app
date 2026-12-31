import { formatDay, formatRupees, maskMobile, todayInIndia } from '@shop/shared';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { LoadProblem } from '@/components/load-problem';
import { Screen } from '@/components/screen';
import { SummaryRow } from '@/components/summary-row';
import { useLanguage } from '@/providers/language';
import { useShop } from '@/providers/shop';
import { loadVendor, loadVendorBalance, loadVendorLedger } from '@/screens/vendors/queries';
import { vendorNote } from '@/screens/vendors/vendor-note';
import { space, useColors } from '@/theme';

export function VendorDetail({ id }: { id: string }) {
  const { t, language } = useLanguage();
  const { shopId } = useShop();
  const colors = useColors();

  const vendor = useQuery({ queryKey: ['vendors', id], queryFn: () => loadVendor(id) });
  const balance = useQuery({ queryKey: ['vendors', id, 'balance', shopId], queryFn: () => loadVendorBalance(id, shopId) });
  const ledger = useQuery({ queryKey: ['vendors', id, 'ledger', shopId], queryFn: () => loadVendorLedger(id, shopId) });

  const owedPaise = balance.data?.owedPaise ?? 0;
  const owes = owedPaise > 0;
  const openBill = (purchaseId: string) => () =>
    router.push({ pathname: '/purchases/[id]', params: { id: purchaseId } });

  const body = () => {
    if (vendor.isError) return <LoadProblem error={vendor.error} onRetry={() => void vendor.refetch()} />;
    if (!vendor.data) return <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />;
    return (
      <>
        <View>
          <AppText color="textMuted">{owes ? vendorNote(t, language, balance.data?.oldestAt ?? null) : t('ven.noDue')}</AppText>
          <AppText variant="hero" color={owes ? 'due' : 'text'} style={styles.amount}>
            {formatRupees(owedPaise)}
          </AppText>
        </View>
        {!vendor.data.phone && <AppText color="textMuted">{t('ven.noNumber')}</AppText>}
        <View style={[styles.history, { borderTopColor: colors.line }]}>
          <AppText variant="label" color="textMuted">
            {t('ven.history')}
          </AppText>
          {ledger.isPending && <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />}
          {ledger.data?.length === 0 && <AppText color="textMuted">{t('ven.noHistory')}</AppText>}
          {ledger.data?.map((row, index) =>
            row.kind === 'bill' ? (
              <SummaryRow
                key={row.purchase_id ?? index}
                title={row.reference || t('ven.bill')}
                hint={[formatDay(todayInIndia(new Date(row.at)), language), row.title].filter(Boolean).join(', ')}
                value={row.amount_paise !== null ? formatRupees(row.amount_paise) : ''}
                onPress={row.purchase_id ? openBill(row.purchase_id) : undefined}
              />
            ) : (
              <SummaryRow
                key={index}
                title={`${t('ven.payment')}, ${t(row.title as 'cash')}`}
                hint={formatDay(todayInIndia(new Date(row.at)), language)}
                value={`− ${formatRupees(row.amount_paise ?? 0)}`}
              />
            ),
          )}
        </View>
      </>
    );
  };

  return (
    <Screen
      title={vendor.data?.name ?? t('tab.money')}
      subtitle={vendor.data?.phone ? maskMobile(vendor.data.phone) : undefined}
      closeLabel={t('common.back')}
      onClose={() => router.back()}
      footer={
        vendor.data &&
        owes && (
          <Button
            look="main"
            label={t('ven.pay')}
            onPress={() => router.push({ pathname: '/vendors/pay', params: { id } })}
          />
        )
      }>
      {body()}
    </Screen>
  );
}

const styles = StyleSheet.create({
  amount: { fontVariant: ['tabular-nums'] },
  history: { marginTop: space.m, paddingTop: space.m, borderTopWidth: 1, gap: space.xs },
});
