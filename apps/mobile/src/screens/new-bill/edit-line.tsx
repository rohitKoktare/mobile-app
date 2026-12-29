import { formatRupees, parseRupees } from '@shop/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { QuantityField, readWhole } from '@/components/quantity-field';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { useLanguage } from '@/providers/language';
import { useShop } from '@/providers/shop';
import { useBill, type Bill, type Line } from '@/screens/new-bill/draft';

export function EditLine() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const { bill } = useBill();
  const line = bill.lines.find((other) => other.key === key);
  // Gone when it was just removed, while this screen closes.
  return line ? <LineForm bill={bill} line={line} /> : null;
}

function LineForm({ bill, line }: { bill: Bill; line: Line }) {
  const { t } = useLanguage();
  const { member } = useShop();
  const { changeLine, removeLine } = useBill();
  // Staff may change the price on a simple bill, but not on a GST invoice. The owner may change both.
  const canSetPrice = member?.role === 'owner' || bill.kind === 'simple';
  const [price, setPrice] = useState(formatRupees(line.pricePaise).replace(/[₹,]/g, ''));
  const [quantity, setQuantity] = useState(String(line.quantity));
  const [tried, setTried] = useState(false);

  const pricePaise = parseRupees(price);
  const pieces = readWhole(quantity);
  const badQuantity = !pieces ? 'error.badNumber' : pieces > line.inStock && !line.unitId ? 'bill.noMore' : null;

  const submit = () => {
    setTried(true);
    if ((canSetPrice && pricePaise === null) || (!line.unitId && badQuantity)) return;
    changeLine({
      ...line,
      pricePaise: canSetPrice ? pricePaise! : line.usualPricePaise,
      quantity: line.unitId ? 1 : pieces!,
    });
    router.back();
  };

  return (
    <Screen
      title={line.title}
      subtitle={line.imei ? `IMEI ${line.imei}` : `${line.inStock} ${t('bill.inStock')}`}
      closeLabel={t('common.back')}
      onClose={() => router.back()}
      footer={
        <>
          <Button
            label={t('common.remove')}
            onPress={() => {
              router.back();
              removeLine(line.key);
            }}
          />
          <Button look="main" label={t('item.update')} onPress={submit} />
        </>
      }>
      {!line.unitId && (
        <QuantityField value={quantity} onChange={setQuantity} error={tried && badQuantity ? t(badQuantity) : null} />
      )}
      {canSetPrice ? (
        <>
          <TextField
            label={t('bill.price')}
            before="₹"
            value={price}
            onChangeText={setPrice}
            keyboardType="decimal-pad"
            error={tried && pricePaise === null ? t('error.badPrice') : null}
          />
          <AppText color="textMuted">
            {t('bill.usualPrice')} {formatRupees(line.usualPricePaise)}
          </AppText>
        </>
      ) : (
        <View>
          <AppText variant="label">{t('bill.price')}</AppText>
          <AppText variant="amount">{formatRupees(line.usualPricePaise)}</AppText>
        </View>
      )}
    </Screen>
  );
}
