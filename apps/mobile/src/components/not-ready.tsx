import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { useLanguage } from '@/providers/language';
import { space, useColors } from '@/theme';

/** Stands in for a screen that has not been built yet. */
export function NotReady({ title, onBack }: { title: string; onBack?: () => void }) {
  const { t } = useLanguage();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { backgroundColor: colors.background, paddingTop: insets.top + space.l }]}>
      <AppText variant="title" accessibilityRole="header">
        {title}
      </AppText>
      <View style={styles.middle}>
        <AppText variant="row">{t('soon.title')}</AppText>
        <AppText color="textMuted">{t('soon.body')}</AppText>
      </View>
      {onBack && (
        <View style={{ paddingBottom: insets.bottom + space.l }}>
          <Button label={t('soon.back')} onPress={onBack} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: space.xl },
  middle: { flex: 1, justifyContent: 'center' },
});
