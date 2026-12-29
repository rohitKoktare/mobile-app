import { formatRupees } from '@shop/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { SymbolView } from 'expo-symbols';
import { router } from 'expo-router';
import { useDeferredValue, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Choice } from '@/components/choice';
import { LoadProblem } from '@/components/load-problem';
import { Scanner } from '@/components/scanner';
import { TextField } from '@/components/text-field';
import { useLanguage } from '@/providers/language';
import { useShop } from '@/providers/shop';
import { loadStock, type Elsewhere, type Kind, type Sort } from '@/screens/stock/queries';
import { StockRow } from '@/screens/stock/row';
import { radius, space, useColors } from '@/theme';

/** The Stock tab: search or scan, filter by kind, and every product with how many it has now. */
export function Stock() {
  const { t, count } = useLanguage();
  const { shopId } = useShop();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [kind, setKind] = useState<Kind>('all');
  const [sort, setSort] = useState<Sort>('name');
  const [scanning, setScanning] = useState(false);
  const [pulling, setPulling] = useState(false);
  const wanted = useDeferredValue(search.trim());

  const stock = useQuery({
    queryKey: ['stock', 'list', shopId, kind, wanted, sort],
    queryFn: () => loadStock(shopId, kind, wanted, sort),
    placeholderData: keepPreviousData,
  });

  const pieces = stock.data?.reduce((sum, row) => sum + row.qty, 0) ?? 0;

  const refresh = async () => {
    setPulling(true);
    await stock.refetch();
    setPulling(false);
  };

  const scanned = (code: string) => {
    setSearch(code);
    setScanning(false);
  };

  /** "₹299, Shop 2 has 8" — the price, then any other shop that holds this product. */
  const hintFor = (pricePaise: number, elsewhere: Elsewhere) =>
    [
      formatRupees(pricePaise),
      ...elsewhere.map((shop) => t('stk.shopHas').replace('{shop}', shop.name).replace('{n}', String(shop.qty))),
    ].join(', ');

  return (
    <View style={[styles.screen, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <AppText variant="title" accessibilityRole="header">
          {t('stk.title')}
        </AppText>
        {stock.data && <AppText color="textMuted">{count(pieces, 'pieces')}</AppText>}
      </View>
      <View style={styles.controls}>
        <View style={styles.searchRow}>
          <View style={styles.searchField}>
            <TextField
              label={t('stk.search')}
              value={search}
              onChangeText={setSearch}
              autoCorrect={false}
              returnKeyType="search"
            />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('stk.scan')}
            accessibilityState={{ selected: scanning }}
            onPress={() => setScanning((on) => !on)}
            style={({ pressed }) => [styles.scan, { backgroundColor: colors.primary }, pressed && styles.pressed]}>
            <SymbolView
              name={{ ios: 'barcode.viewfinder', android: 'barcode_scanner', web: 'qr_code_scanner' }}
              size={26}
              tintColor={colors.background}
            />
          </Pressable>
        </View>
      </View>
      {scanning && <Scanner hint={t('bill.scanHint')} onCode={scanned} height={200} />}
      <View style={styles.filter}>
        <Choice
          label={t('stk.title')}
          value={kind}
          onChange={setKind}
          options={[
            { value: 'all', label: t('stk.all') },
            { value: 'phone', label: t('stk.phones') },
            { value: 'accessory', label: t('stk.accessories') },
          ]}
        />
      </View>
      <View style={styles.filter}>
        <Choice
          label={t('stk.sort')}
          showLabel
          value={sort}
          onChange={setSort}
          options={[
            { value: 'name', label: t('stk.sortName') },
            { value: 'low', label: t('stk.sortLow') },
          ]}
        />
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={pulling} onRefresh={refresh} tintColor={colors.primary} colors={[colors.primary]} />
        }>
        {stock.isPending && <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />}
        {stock.isError && !stock.data && <LoadProblem error={stock.error} onRetry={() => void stock.refetch()} />}
        {stock.data?.length === 0 && (
          <AppText color="textMuted">{wanted ? t('stk.noneFound') : t('stk.none')}</AppText>
        )}
        <View>
          {stock.data?.map((row) => (
            <StockRow
              key={row.id}
              title={[row.name, row.variant].filter(Boolean).join(', ')}
              hint={hintFor(row.price_paise, (row.elsewhere as Elsewhere) ?? [])}
              qty={row.qty}
              alert={row.low}
              note={row.qty === 0 ? t('stk.out') : row.low ? t('stk.low') : ''}
              onPress={() => router.push({ pathname: '/stock/[id]', params: { id: row.id } })}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    minHeight: 64,
    paddingHorizontal: space.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.m,
  },
  controls: { paddingHorizontal: space.xl, paddingBottom: space.s },
  searchRow: { flexDirection: 'row', alignItems: 'flex-end', gap: space.s },
  searchField: { flex: 1 },
  scan: {
    width: 56,
    height: 56,
    borderRadius: radius.field,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
  filter: { paddingHorizontal: space.xl, paddingBottom: space.s },
  content: { flexGrow: 1, paddingHorizontal: space.xl, paddingBottom: space.xl },
});
