import { isGoodPassword } from '@shop/shared';
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Choice } from '@/components/choice';
import { LoadProblem } from '@/components/load-problem';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { confirm } from '@/lib/confirm';
import { saveError } from '@/lib/save-error';
import { useLanguage } from '@/providers/language';
import { useShop } from '@/providers/shop';
import { NewPasswordField } from '@/screens/staff/new-password-field';
import { loadStaffMember, type StaffMember } from '@/screens/staff/queries';
import { useSaveStaff, useSetActive, useSetPassword } from '@/screens/staff/use-save';
import { space, useColors } from '@/theme';

export function StaffMemberScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useLanguage();
  const colors = useColors();
  const person = useQuery({ queryKey: ['staff', id], queryFn: () => loadStaffMember(id) });

  const body = () => {
    if (person.isError) return <LoadProblem error={person.error} onRetry={() => void person.refetch()} />;
    if (!person.data) return <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />;
    return (
      <>
        <Details person={person.data} />
        <Password person={person.data} />
        <OnOff person={person.data} />
      </>
    );
  };

  return (
    <Screen
      title={person.data?.name ?? t('staff.title')}
      subtitle={person.data && !person.data.active ? t('staff.off') : undefined}
      closeLabel={t('common.back')}
      onClose={() => router.back()}>
      {body()}
    </Screen>
  );
}

/** What went wrong, or that it worked. Each part of the screen saves by itself, so each says so itself. */
function Outcome({ save, done }: { save: { isError: boolean; isSuccess: boolean; error: unknown }; done: string }) {
  const { t } = useLanguage();
  if (save.isError) {
    return (
      <AppText color="due" accessibilityLiveRegion="assertive">
        {t(saveError(save.error).key)}
      </AppText>
    );
  }
  if (!save.isSuccess) return null;
  return (
    <AppText color="primary" accessibilityLiveRegion="polite">
      {done}
    </AppText>
  );
}

function Details({ person }: { person: StaffMember }) {
  const { t } = useLanguage();
  const { member } = useShop();
  const save = useSaveStaff();
  const shops = member?.shops ?? [];
  const [name, setName] = useState(person.name);
  const [shopId, setShop] = useState(person.shop_id);
  const [tried, setTried] = useState(false);

  const submit = () => {
    setTried(true);
    if (!name.trim() || !shopId || save.isPending) return;
    save.mutate({ staffId: person.id, name: name.trim(), shopId });
  };

  return (
    <View style={styles.part}>
      <TextField
        label={t('staff.name')}
        value={name}
        onChangeText={(value) => {
          save.reset();
          setName(value);
        }}
        autoCapitalize="words"
        error={tried && !name.trim() ? t('error.required') : null}
      />
      {shops.length > 1 && (
        <Choice
          label={t('staff.shop')}
          showLabel
          options={shops.map((shop) => ({ value: shop.id, label: shop.name }))}
          value={shopId}
          onChange={(value) => {
            save.reset();
            setShop(value);
          }}
        />
      )}
      <View>
        <AppText variant="label">{t('signIn.mobile')}</AppText>
        <AppText variant="row">{person.phone ?? '-'}</AppText>
        <AppText variant="small" color="textMuted">
          {t('staff.mobileFixed')}
        </AppText>
      </View>
      <Outcome save={save} done={t('set.saved')} />
      <Button label={t('staff.save')} busy={save.isPending} onPress={submit} />
    </View>
  );
}

function Password({ person }: { person: StaffMember }) {
  const { t } = useLanguage();
  const colors = useColors();
  const save = useSetPassword();
  const [password, setPassword] = useState('');
  const [tried, setTried] = useState(false);

  const submit = () => {
    setTried(true);
    if (!isGoodPassword(password) || save.isPending) return;
    // The password stays on screen after saving, so the owner can still read it out.
    save.mutate({ staffId: person.id, password });
  };

  return (
    <View style={[styles.part, styles.next, { borderTopColor: colors.line }]}>
      <NewPasswordField
        value={password}
        tried={tried}
        onChange={(value) => {
          save.reset();
          setPassword(value);
        }}
      />
      <Outcome save={save} done={t('staff.passwordSaved')} />
      <Button label={t('staff.setPassword')} busy={save.isPending} onPress={submit} />
    </View>
  );
}

function OnOff({ person }: { person: StaffMember }) {
  const { t } = useLanguage();
  const colors = useColors();
  const save = useSetActive();

  const change = (active: boolean) => save.mutate({ staffId: person.id, active });
  const ask = () =>
    confirm(
      { title: t('staff.askOff'), body: t('staff.offHint'), yes: t('staff.switchOff'), no: t('staff.keepOn') },
      () => change(false),
    );

  return (
    <View style={[styles.part, styles.next, { borderTopColor: colors.line }]}>
      <AppText color="textMuted">{t(person.active ? 'staff.offHint' : 'staff.onHint')}</AppText>
      <Outcome save={save} done={t(person.active ? 'staff.nowOn' : 'staff.nowOff')} />
      <Button
        label={t(person.active ? 'staff.switchOff' : 'staff.switchOn')}
        busy={save.isPending}
        onPress={person.active ? ask : () => change(true)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  part: { gap: space.m },
  next: { marginTop: space.m, paddingTop: space.l, borderTopWidth: 1 },
});
