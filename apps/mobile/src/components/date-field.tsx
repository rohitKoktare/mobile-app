import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { formatDay, todayInIndia } from '@shop/shared';
import { useState } from 'react';
import { Pressable, StyleSheet, useColorScheme, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { useLanguage } from '@/providers/language';
import { radius, space, useColors } from '@/theme';

/** Noon, so that no time zone can push it to the day before or after. */
function toDate(day: string): Date {
  return new Date(`${day}T12:00:00`);
}

function toDay(date: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

/** Picks a day up to today. */
export function DateField({ label, value, onChange }: {
  label: string;
  value: string;
  onChange: (day: string) => void;
}) {
  const { language } = useLanguage();
  const colors = useColors();
  const scheme = useColorScheme();
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.field}>
      <AppText variant="label">{label}</AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${formatDay(value, language)}`}
        onPress={() => setOpen(!open)}
        style={[styles.box, { borderColor: open ? colors.primary : colors.fieldBorder }]}>
        <AppText variant="row">{formatDay(value, language)}</AppText>
      </Pressable>
      {open && (
        <DateTimePicker
          mode="date"
          presentation="dialog"
          accentColor={colors.primary}
          themeVariant={scheme === 'dark' ? 'dark' : 'light'}
          maximumDate={toDate(todayInIndia())}
          value={toDate(value)}
          onValueChange={(_event, date) => {
            setOpen(false);
            onChange(toDay(date));
          }}
          onDismiss={() => setOpen(false)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: space.xs },
  box: { minHeight: 56, borderWidth: 1, borderRadius: radius.field, paddingHorizontal: space.l, justifyContent: 'center' },
});
