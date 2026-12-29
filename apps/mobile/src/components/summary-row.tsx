import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { space, useColors } from '@/theme';

type Props = { title: string; hint: string; value: string; alert?: boolean };

/** One line of a divided list: what it is on the left, the number on the right. */
export function SummaryRow({ title, hint, value, alert = false }: Props) {
  const colors = useColors();
  return (
    <View accessible style={[styles.row, { borderBottomColor: colors.line }]}>
      <View style={styles.words}>
        <AppText variant="row">{title}</AppText>
        <AppText variant="small" color="textMuted">
          {hint}
        </AppText>
      </View>
      <AppText variant="amount" color={alert ? 'due' : 'text'} style={styles.value}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.m,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  words: { flexShrink: 1 },
  value: { flexShrink: 0, fontVariant: ['tabular-nums'] },
});
