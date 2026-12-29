import { formatRupees, parseRupees } from '@shop/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Choice } from '@/components/choice';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { saveError } from '@/lib/save-error';
import { useQuery } from '@tanstack/react-query';
import { useLanguage } from '@/providers/language';
import { useShop } from '@/providers/shop';
import { loadBalance, loadCustomer } from '@/screens/customers/queries';
import { newPaymentId, useTakePayment } from '@/screens/customers/use-take-payment';
import { space } from '@/theme';

export function TakePayment() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useLanguage();
  const { shopId } = useShop();
  const save = useTakePayment();

  const customer = useQuery({ queryKey: ['customers', id], queryFn: () => loadCustomer(id) });
  const balance = useQuery({ queryKey: ['customers', id, 'balance', shopId], queryFn: () => loadBalance(id, shopId) });

  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<'cash' | 'upi' | 'card'>('cash');
  const [tried, setTried] = useState(false);
  // The same id for every retry of this one payment.
  const paymentId = useMemo(() => newPaymentId(), []);

  const amountPaise = parseRupees(amount);
  const owedPaise = balance.data?.owedPaise ?? 0;

  const submit = () => {
    setTried(true);
    if (amountPaise === null || amountPaise <= 0 || save.isPending) return;
    save.mutate(
      { id: paymentId, customerId: id, shopId, amountPaise, method },
      { onSuccess: () => router.back() },
    );
  };

  const failure = save.isError ? saveError(save.error) : null;

  return (
    <Screen
      title={t('pay.title')}
      subtitle={customer.data ? t('pay.towards').replace('{name}', customer.data.name) : undefined}
      closeLabel={t('common.back')}
      onClose={() => router.back()}
      footer={
        <>
          {failure && <AppText color="due">{t(failure.key)}</AppText>}
          <Button
            look="main"
            label={t(save.isPending ? 'pay.title' : 'pay.save')}
            busy={save.isPending}
            onPress={submit}
          />
        </>
      }>
      <TextField
        label={t('pay.amount')}
        before="₹"
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
        autoFocus
        error={tried && (amountPaise === null || amountPaise <= 0) ? t('error.badPrice') : null}
      />
      {owedPaise > 0 && (
        <Button
          label={`${t('pay.full')} (${formatRupees(owedPaise)})`}
          onPress={() => setAmount(formatRupees(owedPaise).replace(/[₹,]/g, ''))}
        />
      )}
      <View style={styles.method}>
        <Choice
          label={t('pay.method')}
          showLabel
          value={method}
          onChange={setMethod}
          options={[
            { value: 'cash', label: t('cash') },
            { value: 'upi', label: t('upi') },
            { value: 'card', label: t('card') },
          ]}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ method: { marginTop: space.xs } });
