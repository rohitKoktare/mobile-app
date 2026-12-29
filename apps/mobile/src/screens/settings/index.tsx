import { isGstin } from '@shop/shared';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { LoadProblem } from '@/components/load-problem';
import { Screen } from '@/components/screen';
import { SummaryRow } from '@/components/summary-row';
import { TextField } from '@/components/text-field';
import { saveError } from '@/lib/save-error';
import { useLanguage } from '@/providers/language';
import { loadBusiness, loadSettingsShops } from '@/screens/settings/queries';
import { useSaveBusiness } from '@/screens/settings/use-save';
import { space, useColors } from '@/theme';

export function Settings() {
  const { t } = useLanguage();
  const colors = useColors();
  const business = useQuery({ queryKey: ['settings', 'business'], queryFn: loadBusiness });
  const shops = useQuery({ queryKey: ['settings', 'shops'], queryFn: loadSettingsShops });

  const body = () => {
    if (business.isError) return <LoadProblem error={business.error} onRetry={() => void business.refetch()} />;
    if (!business.data || !shops.data) return <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />;
    return (
      <>
        <BusinessForm key={business.data.id} initial={business.data} />
        <View style={[styles.shops, { borderTopColor: colors.line }]}>
          <AppText variant="label" color="textMuted">
            {t('set.shops')}
          </AppText>
          {shops.data.map((shop) => (
            <SummaryRow
              key={shop.id}
              title={shop.name}
              hint={shop.address ?? shop.invoice_code}
              value=""
              onPress={() => router.push({ pathname: '/settings/shop', params: { id: shop.id } })}
            />
          ))}
        </View>
      </>
    );
  };

  return (
    <Screen title={t('set.title')} closeLabel={t('common.back')} onClose={() => router.back()}>
      {body()}
    </Screen>
  );
}

function BusinessForm({ initial }: { initial: { name: string; gstin: string | null } }) {
  const { t } = useLanguage();
  const save = useSaveBusiness();
  const [name, setName] = useState(initial.name);
  const [gstin, setGstin] = useState(initial.gstin ?? '');
  const [tried, setTried] = useState(false);

  const trimmedGstin = gstin.trim();
  const gstinBad = trimmedGstin !== '' && !isGstin(trimmedGstin);

  const submit = () => {
    setTried(true);
    if (!name.trim() || gstinBad || save.isPending) return;
    save.mutate({ name: name.trim(), gstin: trimmedGstin });
  };

  const failure = save.isError ? saveError(save.error) : null;

  return (
    <View style={styles.form}>
      <AppText variant="label" color="textMuted">
        {t('set.business')}
      </AppText>
      <TextField
        label={t('set.name')}
        value={name}
        onChangeText={(v) => {
          save.reset();
          setName(v);
        }}
        error={tried && !name.trim() ? t('error.required') : null}
      />
      <TextField
        label={t('set.gstin')}
        value={gstin}
        onChangeText={(v) => {
          save.reset();
          setGstin(v.toUpperCase());
        }}
        autoCapitalize="characters"
        autoCorrect={false}
        error={tried && gstinBad ? t('error.badGstin') : null}
      />
      <AppText variant="small" color="textMuted">
        {t('set.gstinHint')}
      </AppText>
      {failure && <AppText color="due">{t(failure.key)}</AppText>}
      {save.isSuccess && <AppText color="primary">{t('set.saved')}</AppText>}
      <Button label={t('set.saveBusiness')} busy={save.isPending} onPress={submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.s },
  shops: { marginTop: space.m, paddingTop: space.m, borderTopWidth: 1, gap: space.xs },
});
