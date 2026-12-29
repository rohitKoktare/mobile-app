import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { space, useColors } from '@/theme';

type Props = { title: string; hint: string; value: string; alert?: boolean; onPress?: () => void };

/** One line of a divided list: what it is on the left, the number on the right. */
export function SummaryRow({ title, hint, value, alert = false, onPress }: Props) {
  const colors = useColors();
  const content = (
    <>
      <View style={styles.words}>
        <AppText variant="row">{title}</AppText>
        <AppText variant="small" color="textMuted">
          {hint}
        </AppText>
      </View>
      <View style={styles.end}>
        {value !== '' && (
          <AppText variant="amount" color={alert ? 'due' : 'text'} style={styles.value}>
            {value}
          </AppText>
        )}
        {onPress && (
          <SymbolView
            name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
            size={22}
            tintColor={colors.textMuted}
          />
        )}
      </View>
    </>
  );
  const row = [styles.row, { borderBottomColor: colors.line }];
  if (!onPress) {
    return (
      <View accessible style={row}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [row, pressed && { backgroundColor: colors.surface }]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.m,
    minHeight: 56,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  words: { flexShrink: 1 },
  end: { flexShrink: 0, flexDirection: 'row', alignItems: 'center', gap: space.xs },
  value: { fontVariant: ['tabular-nums'] },
});
