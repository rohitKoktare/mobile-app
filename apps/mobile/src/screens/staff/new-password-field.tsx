import { isGoodPassword } from '@shop/shared';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { TextField } from '@/components/text-field';
import { useLanguage } from '@/providers/language';
import { space } from '@/theme';

type Props = { value: string; onChange: (value: string) => void; tried: boolean };

/** A password the owner makes up for someone else. Shown as typed, as the owner has to tell it to them. */
export function NewPasswordField({ value, onChange, tried }: Props) {
  const { t } = useLanguage();
  return (
    <View style={{ gap: space.xs }}>
      <TextField
        label={t('staff.password')}
        value={value}
        onChangeText={onChange}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        error={tried && !isGoodPassword(value) ? t('error.weakPassword') : null}
      />
      <AppText variant="small" color="textMuted">
        {t('staff.passwordHint')}
      </AppText>
    </View>
  );
}
