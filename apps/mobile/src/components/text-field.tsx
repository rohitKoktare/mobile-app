import { useState, type ReactNode, type Ref } from 'react';
import { Platform, StyleSheet, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';

import { AppText } from '@/components/app-text';
import { radius, space, type, useColors } from '@/theme';

type Props = TextInputProps & {
  label: string;
  error?: string | null;
  before?: string;
  after?: ReactNode;
  ref?: Ref<TextInputInstance>;
};

export function TextField({ label, error, before, after, style, onFocus, onBlur, ...props }: Props) {
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  const border = error ? colors.due : focused ? colors.primary : colors.fieldBorder;

  return (
    <View style={styles.field}>
      <AppText variant="label">{label}</AppText>
      <View style={[styles.box, { borderColor: border, borderWidth: focused || error ? 2 : 1 }]}>
        {before && <AppText color="textMuted">{before}</AppText>}
        <TextInput
          {...props}
          accessibilityLabel={props.accessibilityLabel ?? label}
          accessibilityHint={error ?? undefined}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, Platform.OS === 'web' && styles.noOutline, { color: colors.text }, style]}
        />
        {after}
      </View>
      {error && (
        <AppText variant="small" color="due" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: space.xs },
  box: {
    minHeight: 56,
    borderRadius: radius.field,
    paddingLeft: space.l,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
  },
  input: { ...type.row, lineHeight: undefined, flex: 1, minWidth: 0, minHeight: 52, paddingVertical: space.s },
  // The box itself shows focus. React Native's types leave out 'none', which browsers need.
  noOutline: { outlineStyle: 'none' as 'solid' },
});
