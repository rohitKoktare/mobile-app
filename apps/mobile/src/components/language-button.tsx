import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { useLanguage } from '@/providers/language';

/** The language in use is dark, the other one is grey. */
export function LanguageButton() {
  const { language, toggle, t } = useLanguage();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('language.switch')}
      onPress={toggle}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <AppText color="textMuted">
        <AppText variant="label" color={language === 'en' ? 'text' : 'textMuted'}>
          EN
        </AppText>
        {' / '}
        <AppText variant="label" color={language === 'mr' ? 'text' : 'textMuted'}>
          मराठी
        </AppText>
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 48, minWidth: 48, justifyContent: 'center', flexShrink: 0 },
  pressed: { opacity: 0.6 },
});
