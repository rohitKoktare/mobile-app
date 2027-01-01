import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { LoadProblem } from '@/components/load-problem';
import { Screen } from '@/components/screen';
import { SummaryRow } from '@/components/summary-row';
import { useLanguage } from '@/providers/language';
import { loadStaff } from '@/screens/staff/queries';
import { useColors } from '@/theme';

export function StaffList() {
  const { t } = useLanguage();
  const colors = useColors();
  const staff = useQuery({ queryKey: ['staff'], queryFn: loadStaff });

  const body = () => {
    if (staff.isError) return <LoadProblem error={staff.error} onRetry={() => void staff.refetch()} />;
    if (!staff.data) return <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />;
    if (staff.data.length === 0) return <AppText color="textMuted">{t('staff.none')}</AppText>;
    return (
      <View>
        {staff.data.map((person) => (
          <SummaryRow
            key={person.id}
            title={person.name}
            hint={[person.shops?.name, person.phone, !person.active && t('staff.off')].filter(Boolean).join(', ')}
            value=""
            onPress={() => router.push({ pathname: '/staff/[id]', params: { id: person.id } })}
          />
        ))}
      </View>
    );
  };

  return (
    <Screen
      title={t('staff.title')}
      closeLabel={t('common.back')}
      onClose={() => router.back()}
      footer={<Button look="main" label={t('staff.add')} onPress={() => router.push('/staff/add')} />}>
      {body()}
    </Screen>
  );
}
