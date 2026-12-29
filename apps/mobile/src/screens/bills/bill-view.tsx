import { formatDay, formatRupees, todayInIndia } from '@shop/shared';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { LoadProblem } from '@/components/load-problem';
import { SummaryRow } from '@/components/summary-row';
import { useLanguage } from '@/providers/language';
import { loadBill, pendingPaise } from '@/screens/bills/queries';
import { openWhatsApp } from '@/screens/bills/whatsapp';
import { space, useColors } from '@/theme';

/** A saved bill with its WhatsApp button. */
export function BillView({ id }: { id: string }) {
  const { t, language } = useLanguage();
  const colors = useColors();
  const query = useQuery({ queryKey: ['sales', id], queryFn: () => loadBill(id) });
  const [failed, setFailed] = useState(false);
  const bill = query.data;

  if (!bill) {
    return query.isError ? (
      <LoadProblem error={query.error} onRetry={() => void query.refetch()} />
    ) : (
      <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />
    );
  }

  const pending = pendingPaise(bill);
  return (
    <View style={styles.bill}>
      <View>
        <AppText variant="row">{bill.invoice_number}</AppText>
        <AppText color="textMuted">
          {[
            formatDay(todayInIndia(new Date(bill.sold_at)), language),
            bill.shops.name,
            bill.customers?.name ?? t('bills.walkIn'),
            t(bill.kind === 'gst' ? 'bill.gst' : 'bill.simple'),
          ].join(', ')}
        </AppText>
        {bill.status === 'cancelled' && (
          <AppText variant="title" color="due">
            {t('bill.cancelled')}
          </AppText>
        )}
      </View>
      <View>
        {bill.sale_items.map((item) => (
          <SummaryRow
            key={item.line_no}
            title={`${item.description} × ${item.quantity}`}
            hint={item.imei ? `IMEI ${item.imei}` : ''}
            value={formatRupees(item.total_paise)}
          />
        ))}
        <SummaryRow
          title={t('msg.total')}
          hint={`${t('bill.includesGst')} ${formatRupees(bill.cgst_paise + bill.sgst_paise)}`}
          value={formatRupees(bill.total_paise)}
        />
        {pending > 0 && bill.status === 'done' && (
          <SummaryRow title={t('home.pending')} hint="" value={formatRupees(pending)} alert />
        )}
      </View>
      {bill.status === 'done' && (
        <Button
          look="main"
          label={t('bill.send')}
          onPress={() => {
            setFailed(false);
            openWhatsApp(bill, language).catch(() => setFailed(true));
          }}
        />
      )}
      {failed && <AppText color="due">{t('bill.noWhatsapp')}</AppText>}
    </View>
  );
}

const styles = StyleSheet.create({ bill: { gap: space.l } });
