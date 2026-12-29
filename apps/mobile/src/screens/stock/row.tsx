import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { space, useColors } from '@/theme';

type Props = {
  title: string;
  /** Price, and where other shops keep this product. */
  hint: string;
  qty: number;
  alert: boolean;
  /** "running low" or "out of stock", shown under the count in red. Empty when the count is fine. */
  note: string;
  onPress: () => void;
};

/** One product line: what it is on the left, how many on the right, a red note when it is low. */
export function StockRow({ title, hint, qty, alert, note, onPress }: Props) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { borderBottomColor: colors.line },
        pressed && { backgroundColor: colors.surface },
      ]}>
      <View style={styles.words}>
        <AppText variant="row">{title}</AppText>
        <AppText variant="small" color="textMuted">
          {hint}
        </AppText>
      </View>
      <View style={styles.end}>
        <AppText variant="title" color={alert ? 'due' : 'text'} style={styles.count}>
          {qty}
        </AppText>
        {note !== '' && (
          <AppText variant="small" color="due">
            {note}
          </AppText>
        )}
      </View>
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
    paddingVertical: space.m,
    borderBottomWidth: 1,
  },
  words: { flexShrink: 1 },
  end: { flexShrink: 0, alignItems: 'flex-end' },
  count: { fontVariant: ['tabular-nums'] },
});
