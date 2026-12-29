import { isGstin, toMobileNumber, type TextKey } from '@shop/shared';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { LoadProblem } from '@/components/load-problem';
import { Screen } from '@/components/screen';
import { SummaryRow } from '@/components/summary-row';
import { TextField } from '@/components/text-field';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/providers/language';
import { useDraft, type Vendor } from '@/screens/add-stock/draft';
import { useColors } from '@/theme';

export function ChooseVendor() {
  const { t } = useLanguage();
  const colors = useColors();
  const { change } = useDraft();
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState(false);
  const vendors = useQuery({
    queryKey: ['vendors'],
    queryFn: async () => (await supabase.from('vendors').select('id, name, phone').order('name').throwOnError()).data,
  });

  const choose = (vendor: Vendor) => {
    change({ vendor });
    router.back();
  };

  if (adding) return <NewVendor startName={search} onBack={() => setAdding(false)} onDone={choose} />;

  const wanted = search.trim().toLowerCase();
  const matches = (vendors.data ?? []).filter((vendor) => vendor.name.toLowerCase().includes(wanted));
  const noMatch = vendors.data !== undefined && vendors.data.length > 0 && matches.length === 0;
  return (
    <Screen
      title={t('stock.chooseVendor')}
      closeLabel={t('common.back')}
      onClose={() => router.back()}
      footer={
        <Button look={noMatch ? 'main' : 'outline'} label={t('vendor.new')} onPress={() => setAdding(true)} />
      }>
      <TextField label={t('vendor.search')} value={search} onChangeText={setSearch} autoCorrect={false} />
      {vendors.isPending && <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />}
      {vendors.isError && !vendors.data && (
        <LoadProblem error={vendors.error} onRetry={() => void vendors.refetch()} />
      )}
      {vendors.data?.length === 0 && <AppText color="textMuted">{t('vendor.none')}</AppText>}
      {noMatch && <AppText color="textMuted">{t('vendor.noMatch')}</AppText>}
      <View>
        {matches.map((vendor) => (
          <SummaryRow
            key={vendor.id}
            title={vendor.name}
            hint={vendor.phone ?? ''}
            value=""
            onPress={() => choose({ id: vendor.id, name: vendor.name })}
          />
        ))}
      </View>
    </Screen>
  );
}

function NewVendor({ startName, onBack, onDone }: {
  startName: string;
  onBack: () => void;
  onDone: (vendor: Vendor) => void;
}) {
  const { t } = useLanguage();
  const [name, setName] = useState(startName);
  const [phone, setPhone] = useState('');
  const [gstin, setGstin] = useState('');
  const [tried, setTried] = useState(false);

  const mobile = phone.trim() ? toMobileNumber(phone) : '';
  const problems: { name?: TextKey; phone?: TextKey; gstin?: TextKey } = {};
  if (!name.trim()) problems.name = 'error.required';
  if (mobile === null) problems.phone = 'signIn.badMobile';
  if (gstin && !isGstin(gstin)) problems.gstin = 'error.badGstin';
  const shown = tried ? problems : {};

  const submit = () => {
    setTried(true);
    if (Object.keys(problems).length > 0) return;
    onDone({ id: null, name: name.trim(), phone: mobile ?? '', gstin });
  };

  const optional = `(${t('common.optional')})`;
  return (
    <Screen
      title={t('vendor.new')}
      closeLabel={t('common.back')}
      onClose={onBack}
      footer={<Button look="main" label={t('vendor.use')} onPress={submit} />}>
      <TextField label={t('vendor.name')} value={name} onChangeText={setName} error={shown.name && t(shown.name)} />
      <TextField
        label={`${t('signIn.mobile')} ${optional}`}
        before="+91"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        error={shown.phone && t(shown.phone)}
      />
      <TextField
        label={`${t('vendor.gstin')} ${optional}`}
        value={gstin}
        onChangeText={(typed) => setGstin(typed.toUpperCase().replace(/\s/g, ''))}
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={15}
        error={shown.gstin && t(shown.gstin)}
      />
    </Screen>
  );
}
