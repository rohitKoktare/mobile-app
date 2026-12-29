import { formatRupees, parseRupees, type TextKey } from '@shop/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Choice } from '@/components/choice';
import { QuantityField, readWhole } from '@/components/quantity-field';
import { Screen } from '@/components/screen';
import { SummaryRow } from '@/components/summary-row';
import { TextField } from '@/components/text-field';
import { useLanguage } from '@/providers/language';
import { useShop } from '@/providers/shop';
import { useDraft } from '@/screens/add-stock/draft';
import { space, useColors } from '@/theme';

type Field = 'name' | 'price' | 'limit' | 'quantity' | 'imeis' | 'cost';

/** What goes back in the box when an item is opened again: 11500 rather than ₹11,500. */
function rupeesToType(paise: number | null): string {
  return paise === null || paise === 0 ? '' : formatRupees(paise).replace(/[₹,]/g, '');
}

/** How many, at what cost, and the details of a product that is new to the app. */
export function EditItem() {
  const { t, count } = useLanguage();
  const { member } = useShop();
  const { draft, current, changeItem, keepItem, removeItem } = useDraft();
  const colors = useColors();
  const start = current?.newProduct;
  const [name, setName] = useState(start?.name ?? '');
  const [variant, setVariant] = useState(start?.variant ?? '');
  const [price, setPrice] = useState(rupeesToType(start?.pricePaise ?? null));
  const [gstRateBp, setGstRateBp] = useState(start?.gstRateBp ?? 1800);
  const [hsn, setHsn] = useState(start?.hsn ?? '');
  const [limit, setLimit] = useState(start?.lowStockLimit?.toString() ?? '');
  const [quantity, setQuantity] = useState(String(current?.quantity ?? 1));
  const [cost, setCost] = useState(rupeesToType(current?.costPaise ?? null));
  const [tried, setTried] = useState(false);
  if (!current) return null;

  const isOwner = member?.role === 'owner';
  const isBill = draft.kind === 'vendor_bill';
  const isPhone = current.kind === 'phone';
  const listed = draft.items.some((item) => item.productId === current.productId);
  const pricePaise = parseRupees(price);
  const pieces = readWhole(quantity);
  const lowStockLimit = limit.trim() ? readWhole(limit) : null;
  const costPaise = cost.trim() ? parseRupees(cost) : null;
  const problems: Partial<Record<Field, TextKey>> = {};
  if (start) {
    if (!name.trim()) problems.name = 'error.required';
    if (!pricePaise) problems.price = 'error.badPrice';
    if (limit.trim() && lowStockLimit === null) problems.limit = 'error.badNumber';
  }
  if (isPhone && current.imeis.length === 0) problems.imeis = 'item.noImeis';
  if (!isPhone && !pieces) problems.quantity = 'error.badNumber';
  // On a vendor bill the owner needs the cost. For stock already in the shop it can wait.
  if (isOwner && (cost.trim() ? costPaise === null : isBill)) problems.cost = 'error.badPrice';
  // Shown only after trying to save, and gone as soon as it is fixed.
  const problem = (field: Field) => (tried && problems[field] ? t(problems[field]) : null);

  const submit = () => {
    setTried(true);
    if (Object.keys(problems).length > 0) return;

    keepItem({
      ...current,
      ...(start && {
        title: [name.trim(), variant.trim()].filter(Boolean).join(', '),
        gstRateBp,
        newProduct: {
          ...start,
          kind: current.kind,
          name: name.trim(),
          variant: variant.trim(),
          hsn: hsn.trim(),
          gstRateBp,
          pricePaise: pricePaise!,
          lowStockLimit,
        },
      }),
      quantity: pieces ?? 1,
      costPaise,
    });
    router.back();
  };

  return (
    <Screen
      title={current.title || t('item.new')}
      closeLabel={t('common.back')}
      onClose={() => router.back()}
      footer={<Button look="main" label={t(listed ? 'item.update' : 'item.add')} onPress={submit} />}>
      {start && (
        <>
          <Choice
            label={t('item.new')}
            value={current.kind}
            onChange={(kind) =>
              changeItem((item) => ({ ...item, kind, ...(kind === 'accessory' && { imeis: [], imeiOpen: false }) }))
            }
            options={[
              { value: 'phone', label: t('item.phone') },
              { value: 'accessory', label: t('item.accessory') },
            ]}
          />
          {start.barcode ? (
            <AppText color="textMuted">
              {t('item.barcode')} {start.barcode}
            </AppText>
          ) : (
            !isPhone && <AppText color="textMuted">{t('item.ownCode')}</AppText>
          )}
          <TextField
            label={t('item.name')}
            placeholder={t('item.nameHint')}
            placeholderTextColor={colors.textMuted}
            value={name}
            onChangeText={setName}
            error={problem('name')}
          />
          <TextField label={`${t('item.variant')} (${t('common.optional')})`} value={variant} onChangeText={setVariant} />
          <TextField
            label={t('item.price')}
            before="₹"
            value={price}
            onChangeText={setPrice}
            keyboardType="decimal-pad"
            error={problem('price')}
          />
        </>
      )}

      {isPhone ? (
        <View style={styles.group}>
          <View>
            {current.imeis.length > 0 && (
              <SummaryRow
                title={count(current.imeis.length, 'pieces')}
                hint={current.imeis.map((phone) => phone.join(', ')).join('\n')}
                value=""
                onPress={() => router.push('/add-stock/imei')}
              />
            )}
          </View>
          {problem('imeis') && <AppText color="due">{problem('imeis')}</AppText>}
          <Button
            label={t('item.scanImeis')}
            icon={{ ios: 'barcode.viewfinder', android: 'barcode_scanner', web: 'barcode_scanner' }}
            onPress={() => router.push('/add-stock/imei')}
          />
        </View>
      ) : (
        <QuantityField value={quantity} onChange={setQuantity} error={problem('quantity')} />
      )}

      {isOwner && (
        <TextField
          label={`${t(isBill && draft.withGst ? 'item.costBeforeGst' : 'item.cost')}${isBill ? '' : ` (${t('common.optional')})`}`}
          before="₹"
          value={cost}
          onChangeText={setCost}
          keyboardType="decimal-pad"
          error={problem('cost')}
        />
      )}

      {start && (
        <>
          <Choice
            label={t('item.gst')}
            showLabel
            value={gstRateBp}
            onChange={setGstRateBp}
            options={[
              { value: 0, label: '0%' },
              { value: 500, label: '5%' },
              { value: 1800, label: '18%' },
            ]}
          />
          <TextField
            label={`${t('item.hsn')} (${t('common.optional')})`}
            value={hsn}
            onChangeText={setHsn}
            keyboardType="number-pad"
            maxLength={8}
          />
          <TextField
            label={`${t('item.limit')} (${t('common.optional')})`}
            value={limit}
            onChangeText={setLimit}
            keyboardType="number-pad"
            error={problem('limit')}
          />
        </>
      )}
      {listed && (
        <Button
          label={t('common.remove')}
          onPress={() => {
            removeItem(current.productId);
            router.back();
          }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { gap: space.m },
});
