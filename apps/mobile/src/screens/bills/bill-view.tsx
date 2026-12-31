import { formatDay, formatRupees, todayInIndia } from '@shop/shared';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { LoadProblem } from '@/components/load-problem';
import { SummaryRow } from '@/components/summary-row';
import { useLanguage } from '@/providers/language';
import { loadBill, loadCreditNotes, pendingPaise, returnedByLine } from '@/screens/bills/queries';
import { openWhatsApp } from '@/screens/bills/whatsapp';
import { space, useColors } from '@/theme';

/** A saved bill with its WhatsApp button, and any items that came back on it. */
export function BillView({ id }: { id: string }) {
  const { t, language } = useLanguage();
  const colors = useColors();
  const query = useQuery({ queryKey: ['sales', id], queryFn: () => loadBill(id) });
  const notes = useQuery({ queryKey: ['sales', id, 'credit-notes'], queryFn: () => loadCreditNotes(id) });
  const [failed, setFailed] = useState(false);
  const bill = query.data;

  if (!bill || !notes.data) {
    const error = query.error ?? notes.error;
    return error ? (
      <LoadProblem
        error={error}
        onRetry={() => {
          void query.refetch();
          void notes.refetch();
        }}
      />
    ) : (
      <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />
    );
  }

  const returned = returnedByLine(notes.data);
  const piecesBack = [...returned.values()].reduce((sum, n) => sum + n, 0);
  const pieces = bill.sale_items.reduce((sum, item) => sum + item.quantity, 0);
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
        {piecesBack > 0 && (
          <AppText variant="label" color="textMuted">
            {t(piecesBack >= pieces ? 'bill.allReturned' : 'bill.partReturned')}
          </AppText>
        )}
      </View>
      <View>
        {bill.sale_items.map((item) => {
          const back = returned.get(item.id) ?? 0;
          return (
            <SummaryRow
              key={item.line_no}
              title={`${item.description} × ${item.quantity}`}
              hint={[item.imei ? `IMEI ${item.imei}` : '', back > 0 ? t('bill.returnedQty').replace('{n}', String(back)) : '']
                .filter(Boolean)
                .join(', ')}
              value={formatRupees(item.total_paise)}
            />
          );
        })}
        <SummaryRow
          title={t('msg.total')}
          hint={`${t('bill.includesGst')} ${formatRupees(bill.cgst_paise + bill.sgst_paise)}`}
          value={formatRupees(bill.total_paise)}
        />
        {/* Once items came back, what is still owed is on the customer's page, not on the bill. */}
        {pending > 0 && bill.status === 'done' && notes.data.length === 0 && (
          <SummaryRow title={t('home.pending')} hint="" value={formatRupees(pending)} alert />
        )}
      </View>
      {notes.data.length > 0 && (
        <View>
          <AppText variant="label" accessibilityRole="header">
            {t('bill.returns')}
          </AppText>
          {notes.data.map((note) => (
            <SummaryRow
              key={note.id}
              title={`${t('cn.title')} ${note.note_number}`}
              hint={[
                formatDay(todayInIndia(new Date(note.issued_at)), language),
                note.due_lowered_paise > 0 ? t('cust.offDue').replace('{amount}', formatRupees(note.due_lowered_paise)) : '',
                note.refund_paise > 0 ? t('money.paidBack').replace('{amount}', formatRupees(note.refund_paise)) : '',
              ]
                .filter(Boolean)
                .join(', ')}
              value={`− ${formatRupees(note.total_paise)}`}
              onPress={() => router.push({ pathname: '/credit-notes/[id]', params: { id: note.id } })}
            />
          ))}
        </View>
      )}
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
