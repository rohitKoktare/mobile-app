import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { radius, space, useColors } from '@/theme';

type Props<T> = {
  label: string;
  /** Show the label above the choices. Screen readers always hear it. */
  showLabel?: boolean;
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
};

/** Pick one of a few. All choices stay visible. */
export function Choice<T extends string | number>({ label, showLabel = false, options, value, onChange }: Props<T>) {
  const colors = useColors();
  return (
    <View style={styles.field}>
      {showLabel && <AppText variant="label">{label}</AppText>}
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        style={[styles.track, { backgroundColor: colors.surface }]}>
        {options.map((option) => {
          const chosen = option.value === value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: chosen }}
              onPress={() => onChange(option.value)}
              style={[styles.option, chosen && { backgroundColor: colors.primary }]}>
              <AppText variant={chosen ? 'label' : 'body'} color={chosen ? 'background' : 'text'} style={styles.text}>
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: space.xs },
  track: { flexDirection: 'row', gap: space.xs, padding: space.xs, borderRadius: radius.button },
  option: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.field,
    paddingHorizontal: space.xs,
  },
  text: { textAlign: 'center' },
});
