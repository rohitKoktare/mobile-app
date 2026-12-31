import { formatDay, formatRupees, todayInIndia, type TextKey } from '@shop/shared';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { LoadProblem } from '@/components/load-problem';
import { Screen } from '@/components/screen';
import { SummaryRow } from '@/components/summary-row';
import { useLanguage } from '@/providers/language';
import { useShop } from '@/providers/shop';
import { loadStockItem } from '@/screens/stock/queries';
import { space, useColors } from '@/theme';

export function StockDetail({ id }: { id: string }) {
  const { t, language } = useLanguage();
  const { shopId } = useShop();
  const colors = useColors();

  const item = useQuery({ queryKey: ['stock', id, shopId], queryFn: () => loadStockItem(id, shopId) });

  const body = () => {
    if (item.isError) return <LoadProblem error={item.error} onRetry={() => void item.refetch()} />;
    if (!item.data) return <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />;
    const p = item.data;
    const total = p.shops.reduce((sum, shop) => sum + shop.qty, 0);
    const low = p.lowStockLimit !== null && total <= p.lowStockLimit;

    return (
      <>
        <View>
          <AppText color="textMuted">{t('stk.inStock')}</AppText>
          <AppText variant="hero" color={low ? 'due' : 'text'} style={styles.count}>
            {total}
          </AppText>
          {total === 0 ? (
            <AppText color="due">{t('stk.out')}</AppText>
          ) : (
            low && <AppText color="due">{t('stk.low')}</AppText>
          )}
        </View>

        {p.shops.length > 1 && (
          <Section title={t('stk.perShop')}>
            {p.shops.map((shop) => (
              <SummaryRow
                key={shop.name}
                title={shop.name}
                hint=""
                value={String(shop.qty)}
                alert={p.lowStockLimit !== null && shop.qty <= p.lowStockLimit}
              />
            ))}
          </Section>
        )}

        <Section title={t('stk.details')}>
          <SummaryRow title={t('stk.price')} hint="" value={formatRupees(p.pricePaise)} />
          {p.costPaise !== null && <SummaryRow title={t('stk.cost')} hint="" value={formatRupees(p.costPaise)} />}
          <SummaryRow title={t('stk.gst')} hint="" value={`${p.gstRateBp / 100}%`} />
          {p.hsn && <SummaryRow title={t('stk.hsn')} hint="" value={p.hsn} />}
          <SummaryRow title={t('stk.code')} hint="" value={p.sku} />
          <SummaryRow title={t('stk.barcode')} hint={p.barcode ? '' : t('stk.appCode')} value={p.barcode ?? '—'} />
          {p.lowStockLimit !== null && (
            <SummaryRow title={t('stk.limit')} hint="" value={String(p.lowStockLimit)} />
          )}
        </Section>

        {p.kind === 'phone' && (
          <Section title={t('stk.imeis')}>
            {p.imeis.length === 0 && <AppText color="textMuted">{t('stk.out')}</AppText>}
            {p.imeis.map((unit) => (
              <SummaryRow key={unit.imei} title={`IMEI ${unit.imei}`} hint={unit.shop} value="" />
            ))}
          </Section>
        )}

        <Section title={t('stk.movements')}>
          {p.movements.length === 0 && <AppText color="textMuted">{t('stk.noMovements')}</AppText>}
          {p.movements.map((move, index) => (
            <SummaryRow
              key={index}
              title={t(`stk.r.${move.reason}` as TextKey)}
              hint={[formatDay(todayInIndia(new Date(move.at)), language), move.shop].filter(Boolean).join(', ')}
              value={`${move.change > 0 ? '+' : ''}${move.change}`}
            />
          ))}
        </Section>
      </>
    );
  };

  return (
    <Screen
      title={item.data?.name ?? t('stk.title')}
      subtitle={item.data ? [item.data.brand, item.data.variant].filter(Boolean).join(', ') || undefined : undefined}
      closeLabel={t('common.back')}
      onClose={() => router.back()}
      footer={
        item.data && (
          <Button
            label={t('labels.make')}
            icon={{ ios: 'barcode', android: 'barcode', web: 'barcode' }}
            onPress={() => router.push({ pathname: '/labels', params: { items: `${id}:1` } })}
          />
        )
      }>
      {body()}
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const colors = useColors();
  return (
    <View style={[styles.section, { borderTopColor: colors.line }]}>
      <AppText variant="label" color="textMuted">
        {title}
      </AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  count: { fontVariant: ['tabular-nums'] },
  section: { marginTop: space.m, paddingTop: space.m, borderTopWidth: 1, gap: space.xs },
});
