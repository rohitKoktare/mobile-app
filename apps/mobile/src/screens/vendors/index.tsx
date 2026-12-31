import { formatRupees, maskMobile } from '@shop/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useDeferredValue, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Choice } from '@/components/choice';
import { LoadProblem } from '@/components/load-problem';
import { SummaryRow } from '@/components/summary-row';
import { TextField } from '@/components/text-field';
import { useLanguage } from '@/providers/language';
import { useShop } from '@/providers/shop';
import { loadMoney, loadVendors, type Period } from '@/screens/vendors/queries';
import { space, useColors } from '@/theme';

/** The Money tab: today's and this month's cash, and (owner) vendors and what the shop owes them. */
export function Money() {
  const { t, count } = useLanguage();
  const { shopId, member } = useShop();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [period, setPeriod] = useState<Period>('today');
  const [search, setSearch] = useState('');
  const [pulling, setPulling] = useState(false);
  const wanted = useDeferredValue(search.trim());
  const isOwner = member?.role === 'owner';

  const money = useQuery({
    queryKey: ['money', 'summary', shopId, period],
    queryFn: () => loadMoney(shopId, period),
    placeholderData: keepPreviousData,
  });
  const vendors = useQuery({
    queryKey: ['vendors', 'list', shopId, wanted],
    queryFn: () => loadVendors(shopId, wanted),
    enabled: isOwner,
    placeholderData: keepPreviousData,
  });

  const refresh = async () => {
    setPulling(true);
    await Promise.all([money.refetch(), isOwner ? vendors.refetch() : Promise.resolve()]);
    setPulling(false);
  };

  const summary = money.data;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <AppText variant="title" accessibilityRole="header">
          {t('tab.money')}
        </AppText>
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={pulling} onRefresh={refresh} tintColor={colors.primary} colors={[colors.primary]} />
        }>
        <Choice
          label={t('money.today')}
          value={period}
          onChange={setPeriod}
          options={[
            { value: 'today', label: t('money.today') },
            { value: 'month', label: t('money.month') },
          ]}
        />
        <View style={styles.section}>
          {money.isPending && <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />}
          {money.isError && !summary && <LoadProblem error={money.error} onRetry={() => void money.refetch()} />}
          {summary && (
            <>
              <SummaryRow title={t('money.sold')} hint={count(summary.bills, 'bills')} value={formatRupees(summary.salesPaise)} />
              {summary.returns > 0 && (
                <SummaryRow
                  title={t('money.returns')}
                  hint={[
                    count(summary.returns, 'creditNotes'),
                    summary.paidBackPaise > 0
                      ? t('money.paidBack').replace('{amount}', formatRupees(summary.paidBackPaise))
                      : null,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                  value={`− ${formatRupees(summary.returnsPaise)}`}
                />
              )}
              <SummaryRow title={t('money.cashIn')} hint="" value={formatRupees(summary.cashPaise)} />
              <SummaryRow title={t('money.digitalIn')} hint="" value={formatRupees(summary.digitalPaise)} />
              {summary.vendorPaidPaise !== null && (
                <SummaryRow title={t('money.vendorPaid')} hint="" value={formatRupees(summary.vendorPaidPaise)} />
              )}
            </>
          )}
        </View>

        {isOwner && (
          <View style={[styles.vendors, { borderTopColor: colors.line }]}>
            <AppText variant="label" color="textMuted">
              {t('ven.heading')}
            </AppText>
            <TextField
              label={t('ven.search')}
              value={search}
              onChangeText={setSearch}
              autoCorrect={false}
              returnKeyType="search"
            />
            {vendors.isPending && <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />}
            {vendors.isError && !vendors.data && (
              <LoadProblem error={vendors.error} onRetry={() => void vendors.refetch()} />
            )}
            {vendors.data?.length === 0 && (
              <AppText color="textMuted">{wanted ? t('ven.noneFound') : t('ven.none')}</AppText>
            )}
            <View>
              {vendors.data?.map((vendor) => (
                <SummaryRow
                  key={vendor.id}
                  title={vendor.name}
                  hint={vendor.phone ? maskMobile(vendor.phone) : ''}
                  value={vendor.owed_paise > 0 ? formatRupees(vendor.owed_paise) : ''}
                  alert={vendor.owed_paise > 0}
                  onPress={() => router.push({ pathname: '/vendors/[id]', params: { id: vendor.id } })}
                />
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { minHeight: 64, paddingHorizontal: space.xl, justifyContent: 'center' },
  content: { flexGrow: 1, paddingHorizontal: space.xl, paddingBottom: space.xl, gap: space.s },
  section: { minHeight: 40 },
  vendors: { marginTop: space.m, paddingTop: space.m, borderTopWidth: 1, gap: space.s },
});
