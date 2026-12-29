import { formatRupees, type TextKey } from '@shop/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useDeferredValue, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Screen } from '@/components/screen';
import { SummaryRow } from '@/components/summary-row';
import { TextField } from '@/components/text-field';
import { isOffline } from '@/lib/is-offline';
import { useLanguage } from '@/providers/language';
import { findForSale, useBill, type Sellable } from '@/screens/new-bill/draft';
import { useColors } from '@/theme';

/** Adds by name, code or IMEI when the camera cannot, and picks the handset after a model barcode. */
export function FindForBill() {
  const { t } = useLanguage();
  const colors = useColors();
  const { text = '' } = useLocalSearchParams<{ text?: string }>();
  const { bill, add } = useBill();
  const [search, setSearch] = useState(text);
  const [notice, setNotice] = useState<TextKey | null>(null);
  const wanted = useDeferredValue(search.trim());
  const results = useQuery({
    queryKey: ['products', 'sell', bill.shopId, wanted],
    queryFn: () => findForSale(bill.shopId!, wanted),
    enabled: bill.shopId !== null,
    placeholderData: keepPreviousData,
  });
  const listed = new Set(bill.lines.map((line) => line.unitId));
  const rows = (results.data ?? []).filter((row) => !row.unit_id || !listed.has(row.unit_id));

  const choose = (row: Sellable) => {
    const said = add(row);
    if (said === 'bill.added') router.back();
    else setNotice(said);
  };

  return (
    <Screen title={t('bill.addTitle')} closeLabel={t('common.back')} onClose={() => router.back()}>
      <TextField label={t('find.search')} value={search} onChangeText={setSearch} autoCorrect={false} />
      {text !== '' && rows.some((row) => row.unit_id) && <AppText>{t('bill.pickPhone')}</AppText>}
      {notice && (
        <AppText color="due" accessibilityLiveRegion="polite">
          {t(notice)}
        </AppText>
      )}
      {results.isPending && <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />}
      {results.isError && <AppText color="due">{t(isOffline(results.error) ? 'state.offline' : 'state.failed')}</AppText>}
      {results.data && rows.length === 0 && <AppText color="textMuted">{t('bill.notFound')}</AppText>}
      <View>
        {rows.map((row) => (
          <SummaryRow
            key={row.unit_id ?? row.product_id}
            title={[row.name, row.variant].filter(Boolean).join(', ')}
            hint={
              row.unit_id
                ? `IMEI ${row.imei}`
                : row.in_stock > 0
                  ? `${row.in_stock} ${t('bill.inStock')}`
                  : t('bill.noStock')
            }
            value={formatRupees(row.price_paise)}
            onPress={() => choose(row)}
          />
        ))}
      </View>
    </Screen>
  );
}
