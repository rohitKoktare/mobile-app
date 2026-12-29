import { formatRupees, maskMobile } from '@shop/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useDeferredValue, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { LoadProblem } from '@/components/load-problem';
import { SummaryRow } from '@/components/summary-row';
import { TextField } from '@/components/text-field';
import { useLanguage } from '@/providers/language';
import { useShop } from '@/providers/shop';
import { loadCustomers } from '@/screens/customers/queries';
import { space, useColors } from '@/theme';

/** The Customers tab: search, and everyone with what they owe, those owing money first. */
export function Customers() {
  const { t } = useLanguage();
  const { shopId } = useShop();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [pulling, setPulling] = useState(false);
  const wanted = useDeferredValue(search.trim());

  const customers = useQuery({
    queryKey: ['customers', 'list', shopId, wanted],
    queryFn: () => loadCustomers(shopId, wanted),
    placeholderData: keepPreviousData,
  });

  const refresh = async () => {
    setPulling(true);
    await customers.refetch();
    setPulling(false);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <AppText variant="title" accessibilityRole="header">
          {t('cust.title')}
        </AppText>
      </View>
      <View style={styles.search}>
        <TextField
          label={t('cust.search')}
          value={search}
          onChangeText={setSearch}
          autoCorrect={false}
          returnKeyType="search"
        />
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={pulling} onRefresh={refresh} tintColor={colors.primary} colors={[colors.primary]} />
        }>
        {customers.isPending && <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />}
        {customers.isError && !customers.data && (
          <LoadProblem error={customers.error} onRetry={() => void customers.refetch()} />
        )}
        {customers.data?.length === 0 && (
          <AppText color="textMuted">{wanted ? t('cust.noneFound') : t('cust.none')}</AppText>
        )}
        <View>
          {customers.data?.map((customer) => (
            <SummaryRow
              key={customer.id}
              title={customer.name}
              hint={customer.phone ? maskMobile(customer.phone) : ''}
              value={customer.owed_paise > 0 ? formatRupees(customer.owed_paise) : ''}
              alert={customer.owed_paise > 0}
              onPress={() => router.push({ pathname: '/customers/[id]', params: { id: customer.id } })}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { minHeight: 64, paddingHorizontal: space.xl, justifyContent: 'center' },
  search: { paddingHorizontal: space.xl, paddingBottom: space.s },
  content: { flexGrow: 1, paddingHorizontal: space.xl, paddingBottom: space.xl },
});
