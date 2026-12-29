import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { space, useColors } from '@/theme';

type Props = {
  title: string;
  hint: string;
  value: string;
  /** Shown under the amount: a consent warning, an invite to tap, or nothing. */
  note: string;
  /** A consented row with something to send is pressable; otherwise this is just information. */
  onPress?: () => void;
};

/** One customer in the report: what they bought on the left, spend and consent on the right. */
export function ReportRow({ title, hint, value, note, onPress }: Props) {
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
        <AppText variant="title" style={styles.value}>
          {value}
        </AppText>
        {note !== '' && (
          <AppText variant="small" color={onPress ? 'primary' : 'due'}>
            {note}
          </AppText>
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
    paddingVertical: space.m,
    borderBottomWidth: 1,
  },
  words: { flexShrink: 1 },
  end: { flexShrink: 0, alignItems: 'flex-end' },
  value: { fontVariant: ['tabular-nums'] },
});
