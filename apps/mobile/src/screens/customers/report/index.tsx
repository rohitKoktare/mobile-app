import { addMonths, formatRupees, todayInIndia } from '@shop/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useDeferredValue, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Choice } from '@/components/choice';
import { DateField } from '@/components/date-field';
import { LoadProblem } from '@/components/load-problem';
import { Screen } from '@/components/screen';
import { SummaryRow } from '@/components/summary-row';
import { TextField } from '@/components/text-field';
import { useLanguage } from '@/providers/language';
import { useShop } from '@/providers/shop';
import { buildReportCsv, shareReportCsv } from '@/screens/customers/report/csv';
import { loadReport, searchProducts, type ProductOption } from '@/screens/customers/report/queries';
import { ReportRow } from '@/screens/customers/report/row';
import { openPromo } from '@/screens/customers/report/whatsapp';
import { space, useColors } from '@/theme';

type Range = 'month' | '3months' | 'custom';

/** Owner only: who bought what in a date range, a common WhatsApp message, and a sheet export. */
export function CustomerReport() {
  const { t, language, count } = useLanguage();
  const { shopId } = useShop();
  const colors = useColors();
  const today = todayInIndia();

  const [range, setRange] = useState<Range>('month');
  const [customFrom, setCustomFrom] = useState(addMonths(today, -1));
  const [customTo, setCustomTo] = useState(today);
  const [product, setProduct] = useState<ProductOption | null>(null);
  const [productSearch, setProductSearch] = useState('');
  const [message, setMessage] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportProblem, setExportProblem] = useState<'failed' | 'unavailable' | null>(null);
  const [noWhatsapp, setNoWhatsapp] = useState(false);

  const from = range === 'custom' ? customFrom : addMonths(today, range === 'month' ? -1 : -3);
  const to = range === 'custom' ? customTo : today;

  const report = useQuery({
    queryKey: ['report', 'customers', shopId, from, to, product?.id ?? null],
    queryFn: () => loadReport(shopId, from, to, product?.id ?? null),
    placeholderData: keepPreviousData,
  });

  const wantedProduct = useDeferredValue(productSearch.trim());
  const products = useQuery({
    queryKey: ['report', 'products', wantedProduct],
    queryFn: () => searchProducts(wantedProduct),
    enabled: wantedProduct.length > 0,
  });

  const rows = report.data ?? [];
  const consented = rows.filter((row) => row.consent);
  const skipped = rows.length - consented.length;
  const canSend = message.trim().length > 0;

  const chooseProduct = (chosen: ProductOption) => {
    setProduct(chosen);
    setProductSearch('');
  };

  const exportCsv = async () => {
    setExporting(true);
    setExportProblem(null);
    try {
      const shared = await shareReportCsv(buildReportCsv(rows, language), t('rpt.export'));
      if (!shared) setExportProblem('unavailable');
    } catch {
      setExportProblem('failed');
    } finally {
      setExporting(false);
    }
  };

  return (
    <Screen
      title={t('rpt.title')}
      closeLabel={t('common.back')}
      onClose={() => router.back()}
      footer={
        <>
          {exportProblem && (
            <AppText variant="small" color="due">
              {t(exportProblem === 'unavailable' ? 'rpt.shareUnavailable' : 'rpt.exportFailed')}
            </AppText>
          )}
          <Button label={t('rpt.export')} onPress={() => void exportCsv()} busy={exporting} />
        </>
      }>
      <Choice
        label={t('rpt.range')}
        showLabel
        value={range}
        onChange={setRange}
        options={[
          { value: 'month', label: t('rpt.lastMonth') },
          { value: '3months', label: t('rpt.last3Months') },
          { value: 'custom', label: t('rpt.custom') },
        ]}
      />
      {range === 'custom' && (
        <View style={styles.customRange}>
          <View style={styles.customField}>
            <DateField label={t('rpt.from')} value={customFrom} onChange={setCustomFrom} />
          </View>
          <View style={styles.customField}>
            <DateField label={t('rpt.to')} value={customTo} onChange={setCustomTo} />
          </View>
        </View>
      )}

      <View style={styles.field}>
        <AppText variant="label">{t('rpt.product')}</AppText>
        {product ? (
          <SummaryRow
            title={[product.name, product.variant].filter(Boolean).join(', ')}
            hint=""
            value={t('rpt.changeProduct')}
            onPress={() => setProduct(null)}
          />
        ) : (
          <>
            <TextField
              label={t('rpt.productSearch')}
              value={productSearch}
              onChangeText={setProductSearch}
              autoCorrect={false}
            />
            {products.data?.map((option) => (
              <SummaryRow
                key={option.id}
                title={[option.name, option.variant].filter(Boolean).join(', ')}
                hint=""
                value=""
                onPress={() => chooseProduct(option)}
              />
            ))}
            {wantedProduct !== '' && products.data?.length === 0 && (
              <AppText color="textMuted">{t('rpt.noProductMatch')}</AppText>
            )}
          </>
        )}
      </View>

      <TextField label={t('rpt.message')} value={message} onChangeText={setMessage} multiline numberOfLines={3} />

      {report.isPending && <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />}
      {report.isError && !report.data && (
        <LoadProblem error={report.error} onRetry={() => void report.refetch()} />
      )}
      {report.data?.length === 0 && <AppText color="textMuted">{t('rpt.none')}</AppText>}
      {rows.length > 0 && (
        <AppText variant="small" color="textMuted">
          {t('rpt.canMessage').replace('{n}', String(consented.length))}
          {skipped > 0 ? `, ${t('rpt.skippedNoConsent').replace('{n}', String(skipped))}` : ''}
        </AppText>
      )}
      {noWhatsapp && <AppText color="due">{t('bill.noWhatsapp')}</AppText>}
      <View>
        {rows.map((row) => (
          <ReportRow
            key={row.customer_id}
            title={row.name}
            hint={`${count(row.orders, 'bills')}, ${count(row.pieces, 'pieces')}`}
            value={formatRupees(row.spent_paise)}
            note={row.consent ? (canSend ? t('rpt.tapToMessage') : '') : t('rpt.noConsent')}
            onPress={
              row.consent && canSend
                ? () => {
                    setNoWhatsapp(false);
                    openPromo(row.phone, message.trim()).catch(() => setNoWhatsapp(true));
                  }
                : undefined
            }
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: { gap: space.xs },
  customRange: { flexDirection: 'row', gap: space.s },
  customField: { flex: 1 },
});
