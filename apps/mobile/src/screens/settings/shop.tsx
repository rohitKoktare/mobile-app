import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { LoadProblem } from '@/components/load-problem';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { saveError } from '@/lib/save-error';
import { useLanguage } from '@/providers/language';
import { loadSettingsShop, type SettingsShop } from '@/screens/settings/queries';
import { useSaveShop } from '@/screens/settings/use-save';
import { space, useColors } from '@/theme';

export function ShopSettings() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useLanguage();
  const colors = useColors();
  const shop = useQuery({ queryKey: ['settings', 'shop', id], queryFn: () => loadSettingsShop(id) });

  if (shop.isError) {
    return (
      <Screen title={t('set.shopTitle')} closeLabel={t('common.back')} onClose={() => router.back()}>
        <LoadProblem error={shop.error} onRetry={() => void shop.refetch()} />
      </Screen>
    );
  }
  if (!shop.data) {
    return (
      <Screen title={t('set.shopTitle')} closeLabel={t('common.back')} onClose={() => router.back()}>
        <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />
      </Screen>
    );
  }
  return <ShopForm shop={shop.data} />;
}

function ShopForm({ shop }: { shop: SettingsShop }) {
  const { t } = useLanguage();
  const save = useSaveShop();
  const [name, setName] = useState(shop.name);
  const [address, setAddress] = useState(shop.address ?? '');
  const [phone, setPhone] = useState(shop.phone ?? '');
  const [tried, setTried] = useState(false);

  const submit = () => {
    setTried(true);
    if (!name.trim() || save.isPending) return;
    save.mutate(
      { shopId: shop.id, name: name.trim(), address: address.trim(), phone: phone.trim() },
      { onSuccess: () => router.back() },
    );
  };

  const failure = save.isError ? saveError(save.error) : null;

  return (
    <Screen
      title={t('set.shopTitle')}
      closeLabel={t('common.back')}
      onClose={() => router.back()}
      footer={
        <>
          {failure && <AppText color="due">{t(failure.key)}</AppText>}
          <Button look="main" label={t('set.saveShop')} busy={save.isPending} onPress={submit} />
        </>
      }>
      <TextField
        label={t('set.shopName')}
        value={name}
        onChangeText={setName}
        error={tried && !name.trim() ? t('error.required') : null}
      />
      <TextField label={t('set.address')} value={address} onChangeText={setAddress} multiline />
      <TextField label={t('set.phone')} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <View style={styles.locked}>
        <AppText variant="label" color="textMuted">
          {t('set.code')}
        </AppText>
        <AppText variant="row">{shop.invoice_code}</AppText>
        <AppText variant="small" color="textMuted">
          {t('set.codeHint')}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  locked: { gap: space.xs, marginTop: space.xs },
});
