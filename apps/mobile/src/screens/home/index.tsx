import { formatRupees } from '@shop/shared';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { LanguageButton } from '@/components/language-button';
import { LoadProblem } from '@/components/load-problem';
import { SummaryRow } from '@/components/summary-row';
import { useLanguage } from '@/providers/language';
import { useSession } from '@/providers/session';
import { useShop } from '@/providers/shop';
import { SoldToday } from '@/screens/home/sold-today';
import { useHomeSummary, type HomeSummary } from '@/screens/home/use-home-summary';
import { space, useColors } from '@/theme';

export function Home() {
  const { t } = useLanguage();
  const { signOut } = useSession();
  const { member, error: memberError, retry: retryMember, shopId } = useShop();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const home = useHomeSummary(shopId, Boolean(member));
  const [pulling, setPulling] = useState(false);

  const refresh = async () => {
    setPulling(true);
    await home.refetch();
    setPulling(false);
  };

  const body = () => {
    if (member === null) {
      return (
        <View style={styles.message}>
          <AppText variant="row">{t('account.noShop')}</AppText>
          <Button label={t('account.signOut')} onPress={signOut} />
        </View>
      );
    }
    if (!member && memberError) return <LoadProblem error={memberError} onRetry={retryMember} />;
    if (home.data) {
      return (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl refreshing={pulling} onRefresh={refresh} tintColor={colors.primary} colors={[colors.primary]} />
          }>
          {home.isError && (
            <AppText variant="small" color="due" accessibilityLiveRegion="polite">
              {t('state.stale')}
            </AppText>
          )}
          <SoldToday summary={home.data} />
          <Rows summary={home.data} />
        </ScrollView>
      );
    }
    if (home.isError) return <LoadProblem error={home.error} onRetry={() => void home.refetch()} />;
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} accessibilityLabel={t('state.loading')} />
      </View>
    );
  };

  const shopName = member?.shops.find((shop) => shop.id === shopId)?.name ?? t('account.allShops');

  return (
    <View style={[styles.screen, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.header}>
        {member ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={shopName}
            accessibilityHint={t('home.changeShop')}
            onPress={() => router.push('/account')}
            style={({ pressed }) => [styles.shop, pressed && styles.pressed]}>
            <AppText variant="title" numberOfLines={1} style={styles.shopName}>
              {shopName}
            </AppText>
            <SymbolView
              name={{ ios: 'chevron.down', android: 'keyboard_arrow_down', web: 'keyboard_arrow_down' }}
              size={24}
              tintColor={colors.textMuted}
            />
          </Pressable>
        ) : (
          <View />
        )}
        <LanguageButton />
      </View>
      {body()}
      {member && (
        <View style={styles.actions}>
          <Button label={t('home.addStock')} onPress={() => router.push('/add-stock')} />
          <Button
            look="big"
            label={t('home.newBill')}
            icon={{ ios: 'barcode.viewfinder', android: 'barcode_scanner', web: 'barcode_scanner' }}
            onPress={() => router.push('/new-bill')}
          />
        </View>
      )}
    </View>
  );
}

function Rows({ summary }: { summary: HomeSummary }) {
  const { t, count } = useLanguage();
  const colors = useColors();
  return (
    <View style={[styles.rows, { borderTopColor: colors.line }]}>
      <SummaryRow
        title={t('home.customersOwe')}
        hint={count(summary.customersOwing, 'customers')}
        value={formatRupees(summary.customersOwePaise)}
      />
      {summary.vendorsOwedPaise !== null && summary.vendorsOwed !== null && (
        <SummaryRow
          title={t('home.vendorsOwed')}
          hint={count(summary.vendorsOwed, 'vendors')}
          value={formatRupees(summary.vendorsOwedPaise)}
        />
      )}
      {summary.returns > 0 && (
        <SummaryRow
          title={t('home.returnsToday')}
          hint={count(summary.returns, 'creditNotes')}
          value={`− ${formatRupees(summary.returnsPaise)}`}
          onPress={() => router.push('/bills')}
        />
      )}
      <SummaryRow
        title={t('home.runningLow')}
        hint={t('home.runningLowHint')}
        value={count(summary.lowStock, 'items')}
      />
      {summary.costsWaiting !== null && summary.costsWaiting > 0 && (
        <SummaryRow
          title={t('home.costsWaiting')}
          hint={t('home.costsWaitingHint')}
          value={count(summary.costsWaiting, 'bills')}
          onPress={() => router.push('/purchase-costs')}
        />
      )}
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
    gap: space.l,
  },
  shop: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: 48, flexShrink: 1 },
  shopName: { flexShrink: 1 },
  pressed: { opacity: 0.6 },
  content: { flexGrow: 1, paddingHorizontal: space.xl, paddingTop: space.xs, paddingBottom: space.l },
  rows: { marginTop: space.xl, borderTopWidth: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  message: { flex: 1, justifyContent: 'center', gap: space.l, padding: space.xl },
  actions: { gap: 10, paddingHorizontal: space.xl, paddingTop: space.s, paddingBottom: space.l },
});
