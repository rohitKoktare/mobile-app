import { isGoodPassword, toMobileNumber } from '@shop/shared';
import { randomUUID } from 'expo-crypto';
import { router } from 'expo-router';
import { useState } from 'react';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Choice } from '@/components/choice';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { saveError } from '@/lib/save-error';
import { useLanguage } from '@/providers/language';
import { useShop } from '@/providers/shop';
import { NewPasswordField } from '@/screens/staff/new-password-field';
import { useAddStaff } from '@/screens/staff/use-save';

export function AddStaff() {
  const { t } = useLanguage();
  const { member } = useShop();
  const save = useAddStaff();
  const shops = member?.shops ?? [];
  const [id] = useState(() => randomUUID());
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [chosenShop, setShop] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [tried, setTried] = useState(false);

  // With one shop there is nothing to choose. With more, a wrong guess would show them the wrong shop.
  const shopId = shops.length === 1 ? shops[0]!.id : chosenShop;
  const phone = toMobileNumber(mobile);

  const submit = () => {
    setTried(true);
    if (!name.trim() || !phone || !shopId || !isGoodPassword(password) || save.isPending) return;
    save.mutate({ staff: { id, name: name.trim(), phone, shopId }, password }, { onSuccess: () => router.back() });
  };

  const failure = save.isError ? saveError(save.error) : null;

  return (
    <Screen
      title={t('staff.add')}
      closeLabel={t('common.close')}
      onClose={() => router.back()}
      footer={
        <>
          {failure && (
            <AppText color="due" accessibilityLiveRegion="assertive">
              {t(failure.key)}
            </AppText>
          )}
          <Button look="main" label={t('staff.saveNew')} busy={save.isPending} onPress={submit} />
        </>
      }>
      <TextField
        label={t('staff.name')}
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
        error={tried && !name.trim() ? t('error.required') : null}
      />
      <TextField
        label={t('signIn.mobile')}
        before="+91"
        value={mobile}
        onChangeText={setMobile}
        keyboardType="phone-pad"
        error={tried && !phone ? t('signIn.badMobile') : null}
      />
      <AppText variant="small" color="textMuted">
        {t('staff.mobileHint')}
      </AppText>
      {shops.length > 1 && (
        <Choice
          label={t('stock.shop')}
          showLabel
          options={shops.map((shop) => ({ value: shop.id, label: shop.name }))}
          value={shopId}
          onChange={setShop}
        />
      )}
      {tried && !shopId && (
        <AppText variant="small" color="due">
          {t('staff.pickShop')}
        </AppText>
      )}
      <NewPasswordField value={password} onChange={setPassword} tried={tried} />
    </Screen>
  );
}
