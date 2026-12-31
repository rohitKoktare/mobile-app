import { formatRupees, type TextKey } from '@shop/shared';
import { Image } from 'expo-image';
import { router, usePreventRemove } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Choice } from '@/components/choice';
import { DateField } from '@/components/date-field';
import { PaymentSection, readPaid } from '@/components/payment-section';
import { PhotoButtons } from '@/components/photo-buttons';
import { Screen } from '@/components/screen';
import { SummaryRow } from '@/components/summary-row';
import { TextField } from '@/components/text-field';
import { confirm } from '@/lib/confirm';
import { saveError } from '@/lib/save-error';
import { useLanguage } from '@/providers/language';
import { useShop } from '@/providers/shop';
import { draftTotals, pieces, useDraft, type Item } from '@/screens/add-stock/draft';
import { useSaveStock, type SavedStock } from '@/screens/add-stock/use-save-stock';
import { radius, space, useColors } from '@/theme';

export function AddStock() {
  const { t, count } = useLanguage();
  const { member } = useShop();
  const { draft, change, openItem, startAgain } = useDraft();
  const colors = useColors();
  const save = useSaveStock();
  const [saved, setSaved] = useState<SavedStock | null>(null);
  const [tried, setTried] = useState(false);

  const isOwner = member?.role === 'owner';
  const isBill = draft.kind === 'vendor_bill';
  const totals = draftTotals(draft);
  const started = draft.items.length > 0 || draft.vendor !== null || draft.photo !== null || draft.billNumber !== '';

  usePreventRemove(started && !saved, ({ repeat }) =>
    confirm(
      { title: t('stock.discard'), body: t('stock.discardHint'), yes: t('stock.discardYes'), no: t('stock.discardNo') },
      repeat,
    ),
  );

  if (saved) {
    return (
      <Saved
        result={saved}
        isOwner={isOwner}
        labelItems={draft.items
          .filter((item) => item.kind === 'accessory' && !item.hasBarcode)
          .map((item) => `${item.productId}:${item.quantity}`)
          .join(',')}
        onMore={() => {
          startAgain();
          setTried(false);
          setSaved(null);
        }}
      />
    );
  }

  const missing: TextKey | null = !draft.shopId
    ? 'error.needShop'
    : isBill && !draft.vendor
      ? 'error.needVendor'
      : draft.items.length === 0
        ? 'error.needItems'
        : isBill && totals && readPaid(draft.paid, totals.totalPaise) === null
          ? 'error.paidTooMuch'
          : null;

  const submit = () => {
    setTried(true);
    if (!missing) save.mutate(draft, { onSuccess: setSaved });
  };

  const failure = save.isError ? saveError(save.error) : null;
  // Shown only after trying to save, and gone as soon as it is fixed.
  const problem = tried && missing ? missing : null;
  const shops = member?.shops ?? [];

  return (
    <Screen
      title={t('stock.title')}
      subtitle={shops.find((shop) => shop.id === draft.shopId)?.name}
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
          <Button
            look="main"
            label={t(save.isPending ? 'stock.saving' : 'stock.save')}
            busy={save.isPending}
            onPress={submit}
          />
        </>
      }>
      {isOwner && shops.length > 1 && (
        <Choice
          label={t('stock.shop')}
          showLabel
          value={draft.shopId}
          onChange={(shopId) => change({ shopId })}
          options={shops.map((shop) => ({ value: shop.id, label: shop.name }))}
        />
      )}
      <Choice
        label={t('stock.title')}
        value={draft.kind}
        onChange={(kind) => change({ kind })}
        options={[
          { value: 'vendor_bill', label: t('stock.fromVendor') },
          { value: 'opening', label: t('stock.opening') },
        ]}
      />

      {isBill ? (
        <View style={styles.section}>
          <AppText variant="row" accessibilityRole="header">
            1. {t('stock.vendorBill')}
          </AppText>
          <View style={styles.field}>
            <AppText variant="label">{t('stock.vendor')}</AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${t('stock.vendor')}, ${draft.vendor?.name ?? t('stock.chooseVendor')}`}
              onPress={() => router.push('/add-stock/vendor')}
              style={[styles.box, { borderColor: colors.fieldBorder }]}>
              <AppText variant="row" color={draft.vendor ? 'text' : 'primary'} numberOfLines={1}>
                {draft.vendor?.name ?? t('stock.chooseVendor')}
              </AppText>
            </Pressable>
          </View>
          <View style={styles.pair}>
            <View style={styles.half}>
              <TextField
                label={t('stock.billNumber')}
                value={draft.billNumber}
                onChangeText={(billNumber) => change({ billNumber })}
                autoCapitalize="characters"
                autoCorrect={false}
              />
            </View>
            <View style={styles.half}>
              <DateField label={t('stock.billDate')} value={draft.billDate} onChange={(billDate) => change({ billDate })} />
            </View>
          </View>
          {isOwner && (
            <Choice
              label={t('item.gst')}
              value={draft.withGst ? 'gst' : 'none'}
              onChange={(choice) => change({ withGst: choice === 'gst' })}
              options={[
                { value: 'gst', label: t('stock.gstBill') },
                { value: 'none', label: t('stock.withoutGst') },
              ]}
            />
          )}
          <View style={styles.field}>
            <AppText variant="label">{t('stock.photo')}</AppText>
            {draft.photo ? (
              <View style={styles.photoRow}>
                <Image
                  source={{ uri: draft.photo.uri }}
                  contentFit="cover"
                  accessible
                  accessibilityLabel={t('stock.photo')}
                  style={[styles.thumb, { backgroundColor: colors.surface, borderColor: colors.fieldBorder }]}
                />
                <View style={styles.photoSide}>
                  <AppText color="textMuted" accessibilityLiveRegion="polite">
                    {t('stock.photoAdded')}
                  </AppText>
                  {/* The save already took this photo; removing it now would only look like it worked. */}
                  {!save.isPending && <Button label={t('photo.remove')} onPress={() => change({ photo: null })} />}
                </View>
              </View>
            ) : (
              <PhotoButtons onPhoto={(photo) => change({ photo })} busy={save.isPending} />
            )}
          </View>
        </View>
      ) : (
        <AppText color="textMuted">{t('stock.openingHint')}</AppText>
      )}

      <View style={[styles.section, styles.ruled, { borderTopColor: colors.line }]}>
        <AppText variant="row" accessibilityRole="header">
          {isBill && '2. '}
          {t('stock.items')}
        </AppText>
        {draft.items.length === 0 && <AppText color="textMuted">{t('stock.noItems')}</AppText>}
        <View>
          {draft.items.map((item) => (
            <SummaryRow
              key={item.productId}
              title={item.title}
              hint={describe(item, count)}
              value={item.costPaise === null ? '' : formatRupees(item.costPaise * pieces(item))}
              onPress={() => {
                openItem(item);
                router.push('/add-stock/item');
              }}
            />
          ))}
        </View>
        <Button
          label={t(draft.items.length === 0 ? 'stock.scanFirst' : 'stock.scanNext')}
          icon={{ ios: 'barcode.viewfinder', android: 'barcode_scanner', web: 'barcode_scanner' }}
          onPress={() => router.push('/add-stock/find')}
        />
      </View>

      {isBill && draft.items.length > 0 && (
        <View style={[styles.section, styles.ruled, { borderTopColor: colors.line }]}>
          {isOwner && totals ? (
            <>
              <AppText variant="row" accessibilityRole="header">
                3. {t('stock.payment')}
              </AppText>
              <PaymentSection
                {...totals}
                paid={draft.paid}
                onPaid={(paid) => change({ paid })}
                method={draft.method}
                onMethod={(method) => change({ method })}
              />
            </>
          ) : (
            <AppText color="textMuted">{t(isOwner ? 'costs.title' : 'stock.ownerCost')}</AppText>
          )}
        </View>
      )}
    </Screen>
  );
}

function describe(item: Item, count: ReturnType<typeof useLanguage>['count']): string {
  const n = pieces(item);
  const amount = item.costPaise === null ? count(n, 'pieces') : `${n} × ${formatRupees(item.costPaise)}`;
  const needsLabels = item.kind === 'accessory' && !item.hasBarcode;
  return needsLabels ? `${amount}, ${count(n, 'labels')}` : amount;
}

function Saved({ result, isOwner, labelItems, onMore }: {
  result: SavedStock;
  isOwner: boolean;
  /** "productId:count,…" for the items that need our own label. */
  labelItems: string;
  onMore: () => void;
}) {
  const { t, count } = useLanguage();
  return (
    <Screen
      title={t('stock.saved')}
      closeLabel={t('common.close')}
      onClose={() => router.back()}
      footer={
        <>
          <Button label={t('stock.addMore')} onPress={onMore} />
          <Button look="main" label={t('common.done')} onPress={() => router.back()} />
        </>
      }>
      <View style={styles.saved} accessibilityLiveRegion="polite">
        <AppText variant="title">{count(result.pieces, 'pieces')}</AppText>
        {result.labels > 0 && (
          <>
            <AppText>
              {count(result.labels, 'labels')}. {t('stock.printLabels')}
            </AppText>
            {labelItems !== '' && (
              <Button
                label={t('labels.make')}
                icon={{ ios: 'barcode', android: 'barcode', web: 'barcode' }}
                onPress={() => router.push({ pathname: '/labels', params: { items: labelItems } })}
              />
            )}
          </>
        )}
        {result.costMissing && <AppText color="textMuted">{t(isOwner ? 'costs.title' : 'stock.ownerCost')}</AppText>}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: space.m },
  ruled: { borderTopWidth: 1, paddingTop: space.m },
  field: { gap: space.xs },
  box: { minHeight: 56, borderWidth: 1, borderRadius: radius.field, paddingHorizontal: space.l, justifyContent: 'center' },
  pair: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  photoRow: { flexDirection: 'row', gap: space.m, alignItems: 'center' },
  thumb: { width: 96, height: 128, borderRadius: radius.field, borderWidth: 1 },
  photoSide: { flex: 1, gap: space.s },
  saved: { flex: 1, justifyContent: 'center', gap: space.s },
});
