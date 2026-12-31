import { formatDay, formatRupees, todayInIndia, type TextKey } from '@shop/shared';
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
import { loadCreditNote } from '@/screens/credit-notes/queries';
import { openCreditNoteWhatsApp } from '@/screens/credit-notes/whatsapp';
import { radius, space, useColors } from '@/theme';

const handOver: Record<'cash' | 'upi' | 'card', TextKey> = { cash: 'cn.handCash', upi: 'cn.handUpi', card: 'cn.handCard' };

/** One credit note, read-only. Just after a return is saved it also says what to hand the customer. */
export function CreditNote({ id, justSaved }: { id: string; justSaved: boolean }) {
  const { t, language } = useLanguage();
  const colors = useColors();
  const query = useQuery({ queryKey: ['credit-notes', id], queryFn: () => loadCreditNote(id) });
  const [failed, setFailed] = useState(false);
  const note = query.data;
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <Screen
      title={t(justSaved ? 'cn.saved' : 'cn.title')}
      subtitle={note && justSaved ? `${t('cn.title')} ${note.note_number}` : undefined}
      closeLabel={t(justSaved ? 'common.close' : 'common.back')}
      onClose={close}
      footer={
        note && (
          <>
            {failed && <AppText color="due">{t('bill.noWhatsapp')}</AppText>}
            <Button
              look="main"
              label={t('bill.send')}
              onPress={() => {
                setFailed(false);
                openCreditNoteWhatsApp(note, language).catch(() => setFailed(true));
              }}
            />
            {justSaved && <Button label={t('common.done')} onPress={close} />}
          </>
        )
      }>
      {!note ? (
        query.isError ? (
          <LoadProblem error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />
        )
      ) : (
        <View style={styles.note}>
          {justSaved && note.refund_paise > 0 && note.refund_method && (
            <View style={[styles.hand, { backgroundColor: colors.surface }]}>
              <AppText variant="title" accessibilityRole="alert">
                {t(handOver[note.refund_method]).replace('{amount}', formatRupees(note.refund_paise))}
              </AppText>
            </View>
          )}
          <View>
            <AppText variant="row">
              {t('cn.title')} {note.note_number}
            </AppText>
            <AppText color="textMuted">
              {[formatDay(todayInIndia(new Date(note.issued_at)), language), note.shops.name, note.sales.customers?.name ?? t('bills.walkIn')].join(', ')}
            </AppText>
          </View>
          <SummaryRow
            title={t('cn.against')
              .replace('{number}', note.sales.invoice_number)
              .replace('{day}', formatDay(todayInIndia(new Date(note.sales.sold_at)), language))}
            hint={`${t('cn.reason')}: ${t(`ret.r.${note.reason}`)}`}
            value=""
            onPress={() => router.push({ pathname: '/bills/[id]', params: { id: note.sale_id } })}
          />
          <View>
            {note.credit_note_items.map((item) => (
              <SummaryRow
                key={item.sale_items.line_no}
                title={`${item.sale_items.description} × ${item.quantity}`}
                hint={[item.imei ? `IMEI ${item.imei}` : '', item.sale_items.hsn ? `HSN ${item.sale_items.hsn}` : '']
                  .filter(Boolean)
                  .join(', ')}
                value={formatRupees(item.total_paise)}
              />
            ))}
            <SummaryRow title={t('msg.taxable')} hint="" value={formatRupees(note.taxable_paise)} />
            <SummaryRow title="CGST" hint="" value={formatRupees(note.cgst_paise)} />
            <SummaryRow title="SGST" hint="" value={formatRupees(note.sgst_paise)} />
            <SummaryRow title={t('msg.returned')} hint="" value={formatRupees(note.total_paise)} />
            {note.due_lowered_paise > 0 && (
              <SummaryRow title={t('ret.offDue')} hint="" value={`− ${formatRupees(note.due_lowered_paise)}`} />
            )}
            {note.refund_paise > 0 && note.refund_method && (
              <SummaryRow
                title={t('cn.paidBack').replace('{method}', t(note.refund_method))}
                hint=""
                value={formatRupees(note.refund_paise)}
              />
            )}
          </View>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { gap: space.l },
  hand: { padding: space.l, borderRadius: radius.button },
});
