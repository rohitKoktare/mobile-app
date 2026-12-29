import { formatRupees, isGstin, type TextKey } from '@shop/shared';
import { router, usePreventRemove } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Choice } from '@/components/choice';
import { Scanner } from '@/components/scanner';
import { Screen } from '@/components/screen';
import { SummaryRow } from '@/components/summary-row';
import { confirm } from '@/lib/confirm';
import { isOffline } from '@/lib/is-offline';
import { saveError } from '@/lib/save-error';
import { useLanguage } from '@/providers/language';
import { useShop } from '@/providers/shop';
import { BillView } from '@/screens/bills/bill-view';
import { openWhatsApp } from '@/screens/bills/whatsapp';
import { loadBill } from '@/screens/bills/queries';
import { CustomerFields } from '@/screens/new-bill/customer-fields';
import { billTotals, customerNumber, findForSale, useBill } from '@/screens/new-bill/draft';
import { Payments, readPayments } from '@/screens/new-bill/payments';
import { useCustomer } from '@/screens/new-bill/use-customer';
import { useSaveSale, type SavedSale } from '@/screens/new-bill/use-save-sale';
import { space, useColors } from '@/theme';

export function NewBill() {
  const { t, language } = useLanguage();
  const { member } = useShop();
  const { bill, change, add, startAgain } = useBill();
  const colors = useColors();
  const save = useSaveSale();
  const [saved, setSaved] = useState<SavedSale | null>(null);
  const [tried, setTried] = useState(false);
  const [notice, setNotice] = useState<{ key: TextKey; code?: string } | null>(null);
  const checking = useRef(false);

  const number = customerNumber(bill);
  const customer = useCustomer(number);
  const totals = billTotals(bill);
  const paying = readPayments(bill, totals.totalPaise);
  const started = bill.lines.length > 0;

  usePreventRemove(started && !saved, ({ repeat }) =>
    confirm(
      { title: t('stock.discard'), body: t('stock.discardHint'), yes: t('stock.discardYes'), no: t('stock.discardNo') },
      repeat,
    ),
  );

  if (saved) {
    return (
      <Screen
        title={t('bill.saved')}
        closeLabel={t('common.close')}
        onClose={() => router.back()}
        footer={
          <Button
            label={t('bill.another')}
            onPress={() => {
              startAgain();
              setSaved(null);
              setTried(false);
              setNotice(null);
              save.reset();
            }}
          />
        }>
        <BillView id={saved.saleId} />
      </Screen>
    );
  }

  const missing: TextKey | null = !bill.shopId
    ? 'error.needShop'
    : bill.lines.length === 0
      ? 'error.needItems'
      : bill.mobile.trim() && !number
        ? 'signIn.badMobile'
        : !number && paying.pendingPaise > 0
          ? 'error.customerNeeded'
          : number && customer.data === null && !bill.name.trim()
            ? 'error.customerName'
            : bill.kind === 'gst' && bill.gstin && !isGstin(bill.gstin)
              ? 'error.badGstin'
              : paying.problem;

  const submit = () => {
    setTried(true);
    if (missing || save.isPending) return;
    save.mutate(bill, {
      onSuccess: async (result) => {
        setSaved(result);
        if (number) {
          // The bill is saved even if WhatsApp does not open. The next screen has the button again.
          await loadBill(result.saleId)
            .then((full) => openWhatsApp(full, language))
            .catch(() => {});
        }
      },
    });
  };

  const scanned = async (code: string) => {
    if (checking.current || !bill.shopId) return;
    checking.current = true;
    try {
      const found = (await findForSale(bill.shopId, code)).filter((row) => row.exact);
      if (found.length === 0) setNotice({ key: 'bill.notFound', code });
      else if (found.length === 1) setNotice({ key: add(found[0]), code });
      // A phone model's barcode: the handset is chosen by its IMEI.
      else router.push({ pathname: '/new-bill/find', params: { text: code } });
    } catch (error) {
      setNotice({ key: isOffline(error) ? 'state.offline' : 'state.failed' });
    } finally {
      checking.current = false;
    }
  };

  const failure = save.isError ? saveError(save.error) : null;
  const problem = tried && missing ? missing : null;
  const shops = member?.shops ?? [];

  return (
    <Screen
      title={t('home.newBill')}
      subtitle={shops.find((shop) => shop.id === bill.shopId)?.name}
      closeLabel={t('common.close')}
      onClose={() => router.back()}
      footer={
        <>
          {(problem ?? failure) && (
            <AppText color="due" accessibilityLiveRegion="assertive">
              {t(problem ?? failure!.key)}
              {!problem && failure?.detail ? ` ${failure.detail}` : ''}
            </AppText>
          )}
          <View style={styles.total}>
            <View>
              <AppText variant="small" color="textMuted">
                {t('bill.includesGst')}
              </AppText>
              <AppText variant="small" color="textMuted">
                {formatRupees(totals.gstPaise)}
              </AppText>
            </View>
            <AppText variant="hero" style={styles.number} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.3}>
              {formatRupees(totals.totalPaise)}
            </AppText>
          </View>
          <Button
            look="main"
            label={t(save.isPending ? 'stock.saving' : number ? 'bill.saveSend' : 'bill.save')}
            busy={save.isPending}
            onPress={submit}
          />
        </>
      }>
      {/* A bill belongs to one shop, so the shop is fixed once something is on it. */}
      {member?.role === 'owner' && shops.length > 1 && !started && (
        <Choice
          label={t('bill.shop')}
          showLabel
          value={bill.shopId}
          onChange={(shopId) => change({ shopId })}
          options={shops.map((shop) => ({ value: shop.id, label: shop.name }))}
        />
      )}
      <View style={styles.bleed}>
        <Scanner height={150} hint={t('bill.scanHint')} onCode={(code) => void scanned(code)} />
      </View>
      {notice && (
        <AppText accessibilityLiveRegion="polite" color={notice.key === 'bill.added' ? 'text' : 'due'}>
          {t(notice.key)}
          {notice.code && notice.key !== 'bill.added' ? `: ${notice.code}` : ''}
        </AppText>
      )}
      {bill.lines.length === 0 && <AppText color="textMuted">{t('bill.empty')}</AppText>}
      <View>
        {bill.lines.map((line) => (
          <SummaryRow
            key={line.key}
            title={line.unitId ? line.title : `${line.title} × ${line.quantity}`}
            hint={line.imei ? `IMEI ${line.imei}` : ''}
            value={formatRupees(line.quantity * line.pricePaise)}
            onPress={() => router.push({ pathname: '/new-bill/line', params: { key: line.key } })}
          />
        ))}
      </View>
      <Button label={t('bill.addByName')} onPress={() => router.push('/new-bill/find')} />

      {started && (
        <View style={[styles.section, { borderTopColor: colors.line }]}>
          <Choice
            label={t('bill.kind')}
            value={bill.kind}
            onChange={(kind) => change({ kind })}
            options={[
              { value: 'simple', label: t('bill.simple') },
              { value: 'gst', label: t('bill.gst') },
            ]}
          />
          <CustomerFields bill={bill} onChange={change} />
          <Payments bill={bill} totalPaise={totals.totalPaise} onChange={change} />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  // The scanner keeps its own side margins, so the screen's padding is undone around it.
  bleed: { marginHorizontal: -space.xl, marginBottom: -space.m },
  section: { borderTopWidth: 1, paddingTop: space.m, gap: space.m },
  total: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: space.m },
  number: { flexShrink: 1, fontSize: 42, lineHeight: 52, fontVariant: ['tabular-nums'] },
});
