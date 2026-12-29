import { formatRupees, parseRupees } from '@shop/shared';
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Choice } from '@/components/choice';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { saveError } from '@/lib/save-error';
import { useLanguage } from '@/providers/language';
import { useShop } from '@/providers/shop';
import { loadVendor, loadVendorBalance } from '@/screens/vendors/queries';
import { newPaymentId, usePayVendor } from '@/screens/vendors/use-pay-vendor';
import { space } from '@/theme';

export function PayVendor() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useLanguage();
  const { shopId } = useShop();
  const save = usePayVendor();

  const vendor = useQuery({ queryKey: ['vendors', id], queryFn: () => loadVendor(id) });
  const balance = useQuery({ queryKey: ['vendors', id, 'balance', shopId], queryFn: () => loadVendorBalance(id, shopId) });

  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<'cash' | 'upi' | 'bank'>('cash');
  const [tried, setTried] = useState(false);
  // The same id for every retry of this one payment.
  const paymentId = useMemo(() => newPaymentId(), []);

  const amountPaise = parseRupees(amount);
  const owedPaise = balance.data?.owedPaise ?? 0;

  const submit = () => {
    setTried(true);
    if (amountPaise === null || amountPaise <= 0 || save.isPending) return;
    save.mutate({ id: paymentId, vendorId: id, shopId, amountPaise, method }, { onSuccess: () => router.back() });
  };

  const failure = save.isError ? saveError(save.error) : null;

  return (
    <Screen
      title={t('vpay.title')}
      subtitle={vendor.data ? t('vpay.towards').replace('{name}', vendor.data.name) : undefined}
      closeLabel={t('common.back')}
      onClose={() => router.back()}
      footer={
        <>
          {failure && <AppText color="due">{t(failure.key)}</AppText>}
          <Button
            look="main"
            label={t(save.isPending ? 'vpay.title' : 'vpay.save')}
            busy={save.isPending}
            onPress={submit}
          />
        </>
      }>
      <TextField
        label={t('vpay.amount')}
        before="₹"
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
        autoFocus
        error={tried && (amountPaise === null || amountPaise <= 0) ? t('error.badPrice') : null}
      />
      {owedPaise > 0 && (
        <Button
          label={`${t('vpay.full')} (${formatRupees(owedPaise)})`}
          onPress={() => setAmount(formatRupees(owedPaise).replace(/[₹,]/g, ''))}
        />
      )}
      <View style={styles.method}>
        <Choice
          label={t('vpay.method')}
          showLabel
          value={method}
          onChange={setMethod}
          options={[
            { value: 'cash', label: t('cash') },
            { value: 'upi', label: t('upi') },
            { value: 'bank', label: t('bank') },
          ]}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ method: { marginTop: space.xs } });
