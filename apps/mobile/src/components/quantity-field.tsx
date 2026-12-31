import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { TextField } from '@/components/text-field';
import { useLanguage } from '@/providers/language';
import { radius, space, useColors } from '@/theme';

/** A whole number from 1 to 99,999, or null. */
export function readWhole(typed: string): number | null {
  return /^\d{1,5}$/.test(typed.trim()) ? Number(typed) : null;
}

/**
 * "How many?" with one-less and one-more buttons, which stay within `min` and `max`.
 * `item` names what is counted, for screen readers in a list.
 */
export function QuantityField({ value, onChange, error, item, min = 1, max = 99999 }: {
  value: string;
  onChange: (typed: string) => void;
  error?: string | null;
  item?: string;
  min?: number;
  max?: number;
}) {
  const { t } = useLanguage();
  const step = (by: number) => onChange(String(Math.min(max, Math.max(min, (readWhole(value) ?? 0) + by))));
  return (
    <View style={styles.row}>
      <StepButton label={t('item.less')} sign="−" onPress={() => step(-1)} />
      <View style={styles.grow}>
        <TextField
          label={t('item.quantity')}
          accessibilityLabel={item ? `${item}, ${t('item.quantity')}` : undefined}
          value={value}
          onChangeText={onChange}
          keyboardType="number-pad"
          error={error}
          style={styles.centered}
        />
      </View>
      <StepButton label={t('item.more')} sign="+" onPress={() => step(1)} />
    </View>
  );
}

function StepButton({ label, sign, onPress }: { label: string; sign: string; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.step, { borderColor: colors.primary }, pressed && { backgroundColor: colors.surface }]}>
      <AppText variant="title" color="primary">
        {sign}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  grow: { flex: 1 },
  centered: { textAlign: 'center' },
  // Lines up with the box of the field beside it, which has a 25 dp label above it.
  step: {
    width: 56,
    height: 56,
    marginTop: 25 + space.xs,
    borderWidth: 1.5,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
