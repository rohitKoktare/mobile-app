import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { radius, space, useColors } from '@/theme';

type Props = {
  label: string;
  onPress: () => void;
  /** 'main' is the one orange action on a screen. 'big' is the same, larger, for New bill. */
  look?: 'big' | 'main' | 'outline';
  icon?: SymbolViewProps['name'];
  busy?: boolean;
  /** Cannot be pressed now, for example while another button's work is running. Shown faded. */
  disabled?: boolean;
};

export function Button({ label, onPress, look = 'outline', icon, busy = false, disabled = false }: Props) {
  const colors = useColors();
  const filled = look !== 'outline';
  const ink = filled ? colors.onAction : colors.primary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy, disabled: busy || disabled }}
      disabled={busy || disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        look === 'big' && styles.big,
        filled ? { backgroundColor: colors.action } : { borderWidth: 1.5, borderColor: colors.primary },
        pressed && styles.pressed,
        disabled && !busy && styles.faded,
      ]}>
      {busy && <ActivityIndicator color={ink} />}
      {icon && !busy && <SymbolView name={icon} size={look === 'big' ? 28 : 22} tintColor={ink} />}
      <AppText variant={look === 'big' ? 'mainButton' : 'button'} style={[styles.label, { color: ink }]}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    paddingHorizontal: space.l,
    paddingVertical: space.s,
    borderRadius: radius.button,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  big: { minHeight: 76, borderRadius: radius.mainButton },
  pressed: { opacity: 0.75 },
  faded: { opacity: 0.5 },
  label: { flexShrink: 1, textAlign: 'center' },
});
