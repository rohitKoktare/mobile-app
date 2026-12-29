import { todayInIndia } from '@shop/shared';
import { createElement } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { radius, space, type, useColors } from '@/theme';

/** The browser's own date box, for checking the app in a browser. Phones use date-field.tsx. */
export function DateField({ label, value, onChange }: {
  label: string;
  value: string;
  onChange: (day: string) => void;
}) {
  const colors = useColors();
  return (
    <View style={styles.field}>
      <AppText variant="label">{label}</AppText>
      {createElement('input', {
        type: 'date',
        'aria-label': label,
        value,
        max: todayInIndia(),
        onChange: (event: { target: { value: string } }) => event.target.value && onChange(event.target.value),
        style: {
          fontFamily: type.row.fontFamily,
          fontSize: 16,
          height: 56,
          boxSizing: 'border-box',
          width: '100%',
          padding: '0 12px',
          borderRadius: radius.field,
          border: `1px solid ${colors.fieldBorder}`,
          color: colors.text,
          background: colors.background,
        },
      })}
    </View>
  );
}

const styles = StyleSheet.create({ field: { gap: space.xs } });
