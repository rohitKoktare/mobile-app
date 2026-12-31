import { formatDay, formatRupees, isImei, todayInIndia, type TextKey } from '@shop/shared';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useDeferredValue, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { LoadProblem } from '@/components/load-problem';
import { Scanner } from '@/components/scanner';
import { Screen } from '@/components/screen';
import { SummaryRow } from '@/components/summary-row';
import { TextField } from '@/components/text-field';
import { isOffline } from '@/lib/is-offline';
import { useLanguage } from '@/providers/language';
import { useShop } from '@/providers/shop';
import { loadBills, type BillRow } from '@/screens/bills/queries';
import { space, useColors } from '@/theme';

/** The latest 100 bills, newest first, or the bills found by number, mobile, IMEI or credit note number. */
export function Bills() {
  const { t, language } = useLanguage();
  const { shopId } = useShop();
  const colors = useColors();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [scanning, setScanning] = useState(false);
  const [notice, setNotice] = useState<TextKey | null>(null);
  const wanted = useDeferredValue(search.trim());
  const bills = useQuery({
    queryKey: ['sales', 'list', shopId, wanted],
    queryFn: () => loadBills(shopId, wanted),
    placeholderData: keepPreviousData,
  });

  const open = (bill: BillRow, imei: string | null) =>
    router.push({
      pathname: '/bills/[id]',
      params: bill.sale_item_id && imei ? { id: bill.id, line: bill.sale_item_id, imei } : { id: bill.id },
    });

  // A phone brought back: its IMEI finds the one bill it was sold on, which opens with that phone picked.
  const scanned = async (code: string) => {
    if (!isImei(code)) return;
    setScanning(false);
    setSearch(code);
    setNotice(null);
    try {
      const found = await queryClient.fetchQuery({
        queryKey: ['sales', 'list', shopId, code],
        queryFn: () => loadBills(shopId, code),
      });
      const done = found.filter((bill) => bill.status === 'done');
      if (done.length === 1) open(done[0], code);
    } catch (error) {
      setNotice(isOffline(error) ? 'state.offline' : 'state.failed');
    }
  };

  // find_bills names the phone line only for an exact 15-digit IMEI, so no check digit is needed here.
  const typedImei = /^\d{15}$/.test(wanted) ? wanted : null;
  return (
    <Screen
      title={t('bills.title')}
      closeLabel={t('common.back')}
      onClose={() => router.back()}
      top={
        <View style={styles.top}>
          {scanning && <Scanner hint={t('ret.scanImei')} onCode={(code) => void scanned(code)} />}
          <View style={styles.search}>
            <TextField
              label={t('bills.search')}
              value={search}
              onChangeText={setSearch}
              autoCorrect={false}
              autoCapitalize="characters"
              returnKeyType="search"
            />
            <Button
              label={t(scanning ? 'common.close' : 'ret.scanImei')}
              onPress={() => setScanning(!scanning)}
            />
          </View>
        </View>
      }>
      {bills.isPending && <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />}
      {bills.isError && !bills.data && <LoadProblem error={bills.error} onRetry={() => void bills.refetch()} />}
      {notice && <AppText color="due">{t(notice)}</AppText>}
      {bills.data?.length === 0 && <AppText color="textMuted">{t(wanted ? 'bills.noneFound' : 'bills.none')}</AppText>}
      <View>
        {bills.data?.map((bill) => (
          <SummaryRow
            key={bill.id}
            title={bill.customer_name ?? t('bills.walkIn')}
            hint={[
              bill.status === 'cancelled' ? t('bill.cancelled') : null,
              bill.returned_paise > 0
                ? t(bill.returned_paise >= bill.total_paise ? 'bill.allReturned' : 'bill.partReturned')
                : null,
              bill.invoice_number,
              formatDay(todayInIndia(new Date(bill.sold_at)), language),
              shopId ? null : bill.shop_name,
            ]
              .filter(Boolean)
              .join(', ')}
            value={formatRupees(bill.total_paise)}
            alert={bill.status === 'cancelled'}
            onPress={() => open(bill, typedImei)}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingBottom: space.s },
  search: { paddingHorizontal: space.xl, gap: space.s },
});
