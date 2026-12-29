import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { isOffline } from '@/lib/is-offline';
import { useLanguage } from '@/providers/language';
import { space } from '@/theme';

/** Shown in place of a screen's content when nothing could be loaded. */
export function LoadProblem({ error, offline = isOffline(error), onRetry }: {
  error?: unknown;
  offline?: boolean;
  onRetry: () => void;
}) {
  const { t } = useLanguage();
  return (
    <View style={styles.box} accessibilityLiveRegion="polite">
      <AppText variant="title">{t(offline ? 'state.offline' : 'state.failed')}</AppText>
      <AppText color="textMuted">{t(offline ? 'state.offlineHint' : 'state.failedHint')}</AppText>
      <View style={styles.action}>
        <Button label={t('state.retry')} onPress={onRetry} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, justifyContent: 'center', padding: space.xl, gap: space.s },
  action: { marginTop: space.m },
});
