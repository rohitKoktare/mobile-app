import { cleanCode, formatRupees, isImei, returnSplit, returnTotals, type TextKey } from '@shop/shared';
import { useQuery } from '@tanstack/react-query';
import { randomUUID } from 'expo-crypto';
import { router, usePreventRemove } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Choice } from '@/components/choice';
import { LoadProblem } from '@/components/load-problem';
import { QuantityField, readWhole } from '@/components/quantity-field';
import { Scanner } from '@/components/scanner';
import { Screen } from '@/components/screen';
import { SummaryRow } from '@/components/summary-row';
import { TextField } from '@/components/text-field';
import { confirm } from '@/lib/confirm';
import { isOffline } from '@/lib/is-offline';
import { saveError } from '@/lib/save-error';
import { useLanguage } from '@/providers/language';
import { useShop } from '@/providers/shop';
import { loadBill, loadCreditNotes, loadUnitImeis, returnedByLine, type FullBill } from '@/screens/bills/queries';
import {
  useSaveReturn,
  type RefundMethod,
  type ReturnPayload,
  type ReturnReason,
  type SavedReturn,
} from '@/screens/bills/use-save-return';
import { loadBalance } from '@/screens/customers/queries';
import { radius, space, useColors } from '@/theme';

const reasons: ReturnReason[] = ['faulty', 'not_wanted', 'wrong_item', 'other'];

/**
 * Take items back on a bill. `line` comes ticked, with `imei` filled in, when the person came from a scanned IMEI.
 * The money comes off what the customer owes the bill's shop first; only the rest is paid back.
 */
export function ReturnItems({ saleId, line, imei }: { saleId: string; line?: string; imei?: string }) {
  const { t } = useLanguage();
  const { member, shopId } = useShop();
  const colors = useColors();
  const save = useSaveReturn();
  const owner = member?.role === 'owner';

  const bill = useQuery({ queryKey: ['sales', saleId], queryFn: () => loadBill(saleId) });
  const notes = useQuery({ queryKey: ['sales', saleId, 'credit-notes'], queryFn: () => loadCreditNotes(saleId) });
  const customerId = bill.data?.customer_id ?? null;
  const billShop = bill.data?.shop_id ?? null;
  const balance = useQuery({
    queryKey: ['customers', customerId, 'balance', billShop],
    queryFn: () => loadBalance(customerId ?? '', billShop),
    enabled: customerId !== null && billShop !== null,
  });
  const unitIds = (bill.data?.sale_items ?? []).flatMap((item) => (item.unit_id ? [item.unit_id] : []));
  const imeis = useQuery({
    queryKey: ['unit-imeis', unitIds],
    queryFn: () => loadUnitImeis(unitIds),
    enabled: owner && unitIds.length > 0,
  });

  const [counts, setCounts] = useState<Record<string, string>>(line ? { [line]: '1' } : {});
  const [typedImei, setTypedImei] = useState<Record<string, string>>(line && imei ? { [line]: imei } : {});
  const [reason, setReason] = useState<ReturnReason | null>(null);
  const [method, setMethod] = useState<RefundMethod>('cash');
  const [tried, setTried] = useState(false);
  const [scanFor, setScanFor] = useState<string | null>(null);
  // The same id for every try of this one return; nothing is saved under it until a try succeeds.
  const [returnId] = useState(() => randomUUID());
  // Kept from the first press of Save until the database answers. After a lost answer it is sent again unchanged.
  const [frozen, setFrozen] = useState<ReturnPayload | null>(null);
  const [saved, setSaved] = useState<SavedReturn | null>(null);

  const returned = returnedByLine(notes.data ?? []);
  const rows = (bill.data?.sale_items ?? []).map((item) => {
    const left = item.quantity - (returned.get(item.id) ?? 0);
    const phone = item.unit_id !== null;
    const blocked = phone && !owner;
    const typed = counts[item.id] ?? '0';
    const wanted = readWhole(typed);
    const countError =
      phone || left <= 0
        ? null
        : wanted === null
          ? t('error.badNumber')
          : wanted > left
            ? t('ret.onlyLeft').replace('{n}', String(left))
            : null;
    const quantity = blocked || left <= 0 || countError ? 0 : Math.min(wanted ?? 0, left);
    const imeiTyped = cleanCode(typedImei[item.id] ?? '').replace(/\D/g, '');
    const imeiOk = (imeis.data ?? []).some((row) => row.unit_id === item.unit_id && row.imei === imeiTyped);
    return { item, left, phone, blocked, typed, countError, quantity, imeiTyped, imeiOk };
  });
  const chosen = rows.filter((row) => row.quantity > 0);
  const totals = returnTotals(
    chosen.map(({ item, quantity, left }) => ({
      quantity,
      pricePaise: item.unit_price_paise,
      gstRateBp: item.gst_rate_bp,
      soldQuantity: item.quantity,
      returnedQuantity: item.quantity - left,
    })),
  );
  const owedPaise = customerId ? (balance.data?.owedPaise ?? 0) : 0;
  const split = returnSplit(totals.totalPaise, owedPaise);
  const phoneChosen = chosen.some((row) => row.phone);
  const ready =
    bill.data !== undefined &&
    notes.data !== undefined &&
    (customerId === null || balance.data !== undefined) &&
    (!phoneChosen || imeis.data !== undefined);
  const locked = frozen !== null;

  const badLine = rows.find((row) => row.countError);
  let problem: string | null = null;
  if (badLine) problem = `${badLine.countError} (${badLine.item.description})`;
  else if (chosen.length === 0) problem = t('ret.pickOne');
  else if (reason === null) problem = t('ret.pickReason');
  else if (chosen.some((row) => row.phone && row.imeiTyped === '')) problem = t('ret.needImei');
  else if (chosen.some((row) => row.phone && !row.imeiOk)) problem = t('ret.imeiWrong');

  const started = chosen.length > 0 || reason !== null;
  usePreventRemove(started && saved === null, ({ repeat }) =>
    confirm(
      { title: t('stock.discard'), body: t('stock.discardHint'), yes: t('stock.discardYes'), no: t('stock.discardNo') },
      repeat,
    ),
  );

  // The guard above is lifted by the time this runs, so the move to the credit note is not stopped.
  useEffect(() => {
    if (saved) router.replace({ pathname: '/credit-notes/[id]', params: { id: saved.creditNoteId, saved: '1' } });
  }, [saved]);

  const send = (payload: ReturnPayload) => {
    setFrozen(payload);
    save.mutate(payload, {
      onSuccess: setSaved,
      onError: (error) => {
        // No answer: it may have been saved, so only the same return may be sent again.
        if (isOffline(error)) return;
        // A clear no: nothing was saved, so the form opens again with the same id.
        setFrozen(null);
        const { message } = error as { message?: string };
        if (message === 'total_changed' || message === 'refund_changed') {
          void bill.refetch();
          void notes.refetch();
          if (customerId) void balance.refetch();
        }
      },
    });
  };

  const submit = () => {
    if (save.isPending) return;
    if (frozen) {
      send(frozen);
      return;
    }
    setTried(true);
    if (!ready || problem || reason === null) return;
    const payload: ReturnPayload = {
      id: returnId,
      saleId,
      reason,
      items: chosen.map((row) => ({
        saleItemId: row.item.id,
        quantity: row.quantity,
        ...(row.phone ? { imei: row.imeiTyped } : {}),
      })),
      totalPaise: totals.totalPaise,
      refundPaise: split.refundPaise,
      refundMethod: split.refundPaise > 0 ? method : null,
    };
    const body =
      split.refundPaise > 0
        ? t('ret.askRefund')
            .replace('{amount}', formatRupees(split.refundPaise))
            .replace('{method}', t(method))
        : t('ret.askDue').replace('{amount}', formatRupees(split.dueLoweredPaise));
    confirm({ title: t('ret.ask'), body, yes: t('ret.save'), no: t('ret.no') }, () => send(payload));
  };

  const everything = () =>
    setCounts(
      Object.fromEntries(rows.filter((row) => row.left > 0 && !row.blocked).map((row) => [row.item.id, String(row.left)])),
    );

  const failure = save.isError ? saveError(save.error) : null;
  const error = failure
    ? `${t(failure.key)}${failure.detail ? ` ${failure.detail}` : ''}`
    : tried && problem
      ? problem
      : null;

  return (
    <Screen
      title={t('ret.title')}
      subtitle={bill.data ? subtitle(bill.data, t, shopId === null) : undefined}
      closeLabel={t('common.close')}
      onClose={() => router.back()}
      top={
        scanFor !== null && (
          <Scanner
            hint={t('ret.scanImei')}
            onCode={(code) => {
              if (!isImei(code)) return;
              setTypedImei((typed) => ({ ...typed, [scanFor]: code }));
              setScanFor(null);
            }}
          />
        )
      }
      footer={
        <>
          {error && <AppText color="due">{error}</AppText>}
          <Button
            look="main"
            label={
              split.refundPaise > 0
                ? t('ret.saveRefund').replace('{amount}', formatRupees(split.refundPaise))
                : t('ret.save')
            }
            busy={save.isPending}
            disabled={!ready}
            onPress={submit}
          />
        </>
      }>
      {(bill.error ?? notes.error ?? balance.error) && !ready ? (
        <LoadProblem
          error={bill.error ?? notes.error ?? balance.error}
          onRetry={() => {
            void bill.refetch();
            void notes.refetch();
            if (customerId) void balance.refetch();
          }}
        />
      ) : !bill.data || !notes.data ? (
        <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />
      ) : (
        <View style={[styles.form, locked && styles.locked]}>
          <View style={styles.section}>
            <AppText variant="label" accessibilityRole="header">
              {t('ret.pick')}
            </AppText>
            {rows.filter((row) => row.left > 0 && !row.blocked).length >= 2 && (
              <Button label={t('ret.everything')} onPress={everything} />
            )}
            {rows.map((row) => {
              const { item } = row;
              const title = `${item.description} × ${item.quantity}`;
              if (row.left <= 0) {
                return (
                  <SummaryRow key={item.id} title={title} hint={t('ret.allBack')} value={formatRupees(item.total_paise)} />
                );
              }
              if (!row.phone) {
                return (
                  <View key={item.id} style={[styles.line, { borderBottomColor: colors.line }]}>
                    <AppText variant="row">{title}</AppText>
                    <AppText variant="small" color="textMuted">
                      {t('ret.left')
                        .replace('{price}', formatRupees(item.unit_price_paise))
                        .replace('{n}', String(row.left))}
                    </AppText>
                    <QuantityField
                      item={item.description}
                      value={row.typed}
                      min={0}
                      max={row.left}
                      onChange={(typed) => setCounts((all) => ({ ...all, [item.id]: typed }))}
                      error={row.countError}
                    />
                  </View>
                );
              }
              const ticked = row.quantity > 0;
              return (
                <View key={item.id} style={[styles.line, { borderBottomColor: colors.line }]}>
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: ticked, disabled: row.blocked }}
                    accessibilityHint={row.blocked ? t('bill.askOwner') : undefined}
                    disabled={row.blocked}
                    onPress={() => setCounts((all) => ({ ...all, [item.id]: ticked ? '0' : '1' }))}
                    style={styles.check}>
                    <View
                      style={[
                        styles.box,
                        { borderColor: row.blocked ? colors.line : colors.primary },
                        ticked && { backgroundColor: colors.primary },
                      ]}>
                      {ticked && (
                        <SymbolView
                          name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                          size={18}
                          tintColor={colors.background}
                        />
                      )}
                    </View>
                    <View style={styles.words}>
                      <AppText variant="row" color={row.blocked ? 'textMuted' : 'text'}>
                        {title}
                      </AppText>
                      <AppText variant="small" color="textMuted">
                        {row.blocked
                          ? t('bill.askOwner')
                          : [item.imei ? `IMEI ${item.imei}` : '', formatRupees(item.unit_price_paise)]
                              .filter(Boolean)
                              .join(', ')}
                      </AppText>
                    </View>
                  </Pressable>
                  {ticked && (
                    <View style={styles.imei}>
                      <TextField
                        label={t('ret.imei')}
                        value={typedImei[item.id] ?? ''}
                        onChangeText={(typed) => setTypedImei((all) => ({ ...all, [item.id]: typed }))}
                        keyboardType="number-pad"
                        maxLength={18}
                        error={
                          tried && row.imeiTyped === ''
                            ? t('ret.needImei')
                            : row.imeiTyped.length >= 15 && imeis.data && !row.imeiOk
                              ? t('ret.imeiWrong')
                              : null
                        }
                      />
                      {row.imeiOk && <AppText color="primary">✓ {t('ret.imeiOk')}</AppText>}
                      <Button
                        label={t(scanFor === item.id ? 'common.close' : 'ret.scanImei')}
                        onPress={() => setScanFor(scanFor === item.id ? null : item.id)}
                      />
                    </View>
                  )}
                </View>
              );
            })}
          </View>

          <Choice
            label={t('ret.reason')}
            showLabel
            value={reason}
            onChange={setReason}
            options={reasons.map((value) => ({ value, label: t(`ret.r.${value}`) }))}
          />
          {tried && reason === null && <AppText color="due">{t('ret.pickReason')}</AppText>}

          {chosen.length > 0 && (
            <View>
              <SummaryRow
                title={t('ret.value')}
                hint={`${t('bill.includesGst')} ${formatRupees(totals.gstPaise)}`}
                value={formatRupees(totals.totalPaise)}
              />
              {split.dueLoweredPaise > 0 && (
                <SummaryRow
                  title={t('ret.offDue')}
                  hint={t('ret.owesAfter').replace('{amount}', formatRupees(owedPaise - split.dueLoweredPaise))}
                  value={`− ${formatRupees(split.dueLoweredPaise)}`}
                />
              )}
              {split.refundPaise > 0 ? (
                <>
                  <SummaryRow title={t('ret.payBack')} hint="" value={formatRupees(split.refundPaise)} />
                  <View style={styles.method}>
                    <Choice
                      label={t('ret.payBackHow')}
                      showLabel
                      value={method}
                      onChange={setMethod}
                      options={[
                        { value: 'cash', label: t('cash') },
                        { value: 'upi', label: t('upi') },
                        { value: 'card', label: t('card') },
                      ]}
                    />
                  </View>
                </>
              ) : (
                <AppText color="textMuted" style={styles.method}>
                  {t('ret.nothingBack')}
                </AppText>
              )}
              <AppText color="textMuted" style={styles.method}>
                {t('ret.backToStock')}
              </AppText>
            </View>
          )}
        </View>
      )}
    </Screen>
  );
}

function subtitle(bill: FullBill, t: (key: TextKey) => string, allShops: boolean): string {
  return [
    t('ret.ofBill').replace('{number}', bill.invoice_number),
    bill.customers?.name ?? t('bills.walkIn'),
    allShops ? bill.shops.name : null,
  ]
    .filter(Boolean)
    .join(', ');
}

const styles = StyleSheet.create({
  form: { gap: space.l },
  // While a save is out, nothing can be changed; Save sends the same return again.
  locked: { opacity: 0.6, pointerEvents: 'none' },
  section: { gap: space.s },
  line: { gap: space.xs, paddingVertical: space.s, borderBottomWidth: 1 },
  check: { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 56 },
  box: {
    width: 28,
    height: 28,
    borderWidth: 2,
    borderRadius: radius.bar,
    alignItems: 'center',
    justifyContent: 'center',
  },
  words: { flexShrink: 1 },
  imei: { gap: space.s, paddingBottom: space.s },
  method: { marginTop: space.s },
});
