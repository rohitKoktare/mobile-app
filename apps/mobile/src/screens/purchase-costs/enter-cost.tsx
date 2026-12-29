import { formatDay, parseRupees, purchaseTotals } from '@shop/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Choice } from '@/components/choice';
import { LoadProblem } from '@/components/load-problem';
import { PaymentSection, readPaid, type PayMethod } from '@/components/payment-section';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { saveError } from '@/lib/save-error';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/providers/language';
import { loadPhoto, loadPurchase } from '@/screens/purchase-costs/queries';
import { radius, space, useColors } from '@/theme';

/** The owner fills in what a bill cost, after staff added the stock. */
export function EnterCost({ id }: { id: string }) {
  const { t, count, language } = useLanguage();
  const colors = useColors();
  const queryClient = useQueryClient();
  const purchase = useQuery({ queryKey: ['purchases', id], queryFn: () => loadPurchase(id) });
  const bill = purchase.data;
  const [showPhoto, setShowPhoto] = useState(false);
  const photo = useQuery({
    queryKey: ['bill-photo', bill?.photo_path],
    queryFn: () => loadPhoto(bill!.photo_path!),
    enabled: showPhoto && Boolean(bill?.photo_path),
  });
  const [withGst, setWithGst] = useState(true);
  const [costs, setCosts] = useState<Record<string, string>>({});
  const [paid, setPaid] = useState('');
  const [method, setMethod] = useState<PayMethod>('cash');
  const [tried, setTried] = useState(false);

  const save = useMutation({
    networkMode: 'always',
    mutationFn: async (p: Record<string, unknown>) => {
      const { error } = await supabase.rpc('enter_purchase_cost', { p: p as never });
      // An earlier try was saved but its answer got lost.
      if (error && error.message !== 'cost_already_entered') throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries();
      router.back();
    },
  });

  const header = { title: t('costs.title'), closeLabel: t('common.back'), onClose: () => router.back() };
  if (!bill) {
    return (
      <Screen {...header}>
        {purchase.isError ? (
          <LoadProblem error={purchase.error} onRetry={() => void purchase.refetch()} />
        ) : (
          <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />
        )}
      </Screen>
    );
  }

  const isBill = bill.kind === 'vendor_bill';
  const gst = isBill && withGst;
  // Phones are stored one by one, so the same product is shown once with its count.
  const products = [...new Map(bill.purchase_items.map((item) => [item.product_id, item])).values()].map((item) => ({
    id: item.product_id,
    title: [item.products.name, item.products.variant].filter(Boolean).join(', '),
    pieces: bill.purchase_items
      .filter((other) => other.product_id === item.product_id)
      .reduce((sum, other) => sum + other.quantity, 0),
  }));
  const costOf = (productId: string) => parseRupees(costs[productId] ?? '');
  const complete = products.every((product) => costOf(product.id) !== null);
  const totals = complete
    ? purchaseTotals(
        bill.purchase_items.map((item) => ({
          quantity: item.quantity,
          costPaise: costOf(item.product_id)!,
          gstRateBp: item.gst_rate_bp,
        })),
        gst,
      )
    : null;

  const submit = () => {
    setTried(true);
    if (!totals) return;
    const paidPaise = isBill ? readPaid(paid, totals.totalPaise) : 0;
    if (paidPaise === null) return;
    save.mutate({
      purchaseId: bill.id,
      withGst: gst,
      costs: products.map((product) => ({ productId: product.id, costPaise: costOf(product.id) })),
      totalPaise: totals.totalPaise,
      paidPaise,
      method: paidPaise > 0 ? method : null,
    });
  };

  return (
    <Screen
      {...header}
      title={bill.vendors?.name ?? t('stock.opening')}
      subtitle={[bill.bill_number, formatDay(bill.bill_date, language)].filter(Boolean).join(', ')}
      footer={
        <>
          {save.isError && (
            <AppText color="due" accessibilityLiveRegion="assertive">
              {t(saveError(save.error).key)}
            </AppText>
          )}
          <Button look="main" label={t(save.isPending ? 'stock.saving' : 'costs.save')} busy={save.isPending} onPress={submit} />
        </>
      }>
      {bill.photo_path && (
        <Button label={t(showPhoto ? 'costs.hidePhoto' : 'costs.showPhoto')} onPress={() => setShowPhoto(!showPhoto)} />
      )}
      {showPhoto && photo.data && (
        <Image
          source={photo.data}
          contentFit="contain"
          accessibilityLabel={t('stock.photo')}
          style={[styles.photo, { backgroundColor: colors.surface }]}
        />
      )}
      {showPhoto && photo.isError && <AppText color="due">{t('state.failed')}</AppText>}
      {isBill && (
        <Choice
          label={t('item.gst')}
          value={withGst ? 'gst' : 'none'}
          onChange={(choice) => setWithGst(choice === 'gst')}
          options={[
            { value: 'gst', label: t('stock.gstBill') },
            { value: 'none', label: t('stock.withoutGst') },
          ]}
        />
      )}
      {products.map((product) => (
        <View key={product.id} style={[styles.product, { borderTopColor: colors.line }]}>
          <AppText variant="row">{product.title}</AppText>
          <AppText variant="small" color="textMuted">
            {count(product.pieces, 'pieces')}
          </AppText>
          <TextField
            label={t(gst ? 'item.costBeforeGst' : 'item.cost')}
            before="₹"
            value={costs[product.id] ?? ''}
            onChangeText={(typed) => setCosts((old) => ({ ...old, [product.id]: typed }))}
            keyboardType="decimal-pad"
            error={tried && costOf(product.id) === null ? t('error.badPrice') : null}
          />
        </View>
      ))}
      {isBill && totals && (
        <View style={[styles.product, { borderTopColor: colors.line }]}>
          <PaymentSection {...totals} paid={paid} onPaid={setPaid} method={method} onMethod={setMethod} />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  photo: { width: '100%', height: 420, borderRadius: radius.field },
  product: { borderTopWidth: 1, paddingTop: space.m },
});
