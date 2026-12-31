import { formatDay, formatRupees, maskMobile, todayInIndia } from '@shop/shared';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { LoadProblem } from '@/components/load-problem';
import { Screen } from '@/components/screen';
import { SummaryRow } from '@/components/summary-row';
import { useLanguage } from '@/providers/language';
import { useShop } from '@/providers/shop';
import { loadBalance, loadCustomer, loadLedger } from '@/screens/customers/queries';
import { pendingNote } from '@/screens/customers/pending-note';
import { openReminder } from '@/screens/customers/whatsapp';
import { space, useColors } from '@/theme';

export function CustomerDetail({ id }: { id: string }) {
  const { t, language } = useLanguage();
  const { shopId } = useShop();
  const colors = useColors();
  const [failed, setFailed] = useState(false);

  const customer = useQuery({ queryKey: ['customers', id], queryFn: () => loadCustomer(id) });
  const balance = useQuery({ queryKey: ['customers', id, 'balance', shopId], queryFn: () => loadBalance(id, shopId) });
  const ledger = useQuery({ queryKey: ['customers', id, 'ledger', shopId], queryFn: () => loadLedger(id, shopId) });

  const owedPaise = balance.data?.owedPaise ?? 0;
  const owes = owedPaise > 0;

  const remind = () => {
    setFailed(false);
    // Without a number the screen already says so (cust.noNumber).
    if (!customer.data?.phone) return;
    openReminder(
      { name: customer.data.name, phone: customer.data.phone, owedPaise, businessName: customer.data.businesses.name },
      language,
    ).catch(() => setFailed(true));
  };

  const body = () => {
    if (customer.isError) return <LoadProblem error={customer.error} onRetry={() => void customer.refetch()} />;
    if (!customer.data) return <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />;
    return (
      <>
        <View>
          <AppText color="textMuted">{owes ? pendingNote(t, language, balance.data?.oldestAt ?? null) : t('cust.noDue')}</AppText>
          <AppText variant="hero" color={owes ? 'due' : 'text'} style={styles.amount}>
            {formatRupees(owedPaise)}
          </AppText>
        </View>
        {!customer.data.phone && <AppText color="textMuted">{t('cust.noNumber')}</AppText>}
        <View style={[styles.history, { borderTopColor: colors.line }]}>
          <AppText variant="label" color="textMuted">
            {t('cust.history')}
          </AppText>
          {ledger.isPending && <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />}
          {ledger.data?.length === 0 && <AppText color="textMuted">{t('cust.noHistory')}</AppText>}
          {ledger.data?.map((row, index) =>
            row.kind === 'bill' ? (
              <SummaryRow
                key={row.reference ?? index}
                title={row.reference ?? ''}
                hint={[
                  row.status === 'cancelled' ? t('bill.cancelled') : null,
                  formatDay(todayInIndia(new Date(row.at)), language),
                  row.title,
                ]
                  .filter(Boolean)
                  .join(', ')}
                value={formatRupees(row.amount_paise)}
                onPress={row.sale_id ? () => router.push({ pathname: '/bills/[id]', params: { id: row.sale_id! } }) : undefined}
              />
            ) : row.kind === 'return' ? (
              <SummaryRow
                key={row.reference ?? index}
                title={`${t('cust.return')} ${row.reference ?? ''}`}
                hint={[
                  formatDay(todayInIndia(new Date(row.at)), language),
                  row.title,
                  row.pending_paise > 0 ? t('cust.offDue').replace('{amount}', formatRupees(row.pending_paise)) : null,
                ]
                  .filter(Boolean)
                  .join(', ')}
                value={`− ${formatRupees(row.amount_paise)}`}
                onPress={row.sale_id ? () => router.push({ pathname: '/bills/[id]', params: { id: row.sale_id! } }) : undefined}
              />
            ) : (
              <SummaryRow
                key={index}
                title={`${t('cust.payment')}, ${t(row.title as 'cash')}`}
                hint={formatDay(todayInIndia(new Date(row.at)), language)}
                value={`− ${formatRupees(row.amount_paise)}`}
              />
            ),
          )}
        </View>
      </>
    );
  };

  return (
    <Screen
      title={customer.data?.name ?? t('cust.title')}
      subtitle={customer.data?.phone ? maskMobile(customer.data.phone) : undefined}
      closeLabel={t('common.back')}
      onClose={() => router.back()}
      footer={
        customer.data && (
          <>
            {failed && <AppText color="due">{t('bill.noWhatsapp')}</AppText>}
            <View style={styles.actions}>
              {owes && customer.data.phone && (
                <View style={styles.action}>
                  <Button label={t('cust.remind')} onPress={remind} />
                </View>
              )}
              <View style={styles.action}>
                <Button
                  look="main"
                  label={t('cust.takePayment')}
                  onPress={() => router.push({ pathname: '/customers/pay', params: { id } })}
                />
              </View>
            </View>
          </>
        )
      }>
      {body()}
    </Screen>
  );
}

const styles = StyleSheet.create({
  amount: { fontVariant: ['tabular-nums'] },
  history: { marginTop: space.m, paddingTop: space.m, borderTopWidth: 1, gap: space.xs },
  actions: { flexDirection: 'row', gap: 10 },
  action: { flex: 1 },
});
