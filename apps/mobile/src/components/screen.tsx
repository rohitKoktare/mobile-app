import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { space, useColors } from '@/theme';

type Props = {
  title: string;
  /** Under the title, for example which shop this is for. */
  subtitle?: string;
  closeLabel: string;
  onClose: () => void;
  /** Stays in place between the header and the part that scrolls. */
  top?: ReactNode;
  /** Stays at the bottom, within reach of the thumb. */
  footer?: ReactNode;
  children: ReactNode;
};

/** A full-screen task: title, close, content that scrolls, main action at the bottom. */
export function Screen({ title, subtitle, closeLabel, onClose, top, footer, children }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      // Android already resizes the window for the keyboard (windowSoftInputMode="adjustResize", the
      // default); adding 'height' here on top of that shrinks the content twice, so fields near the
      // bottom end up squeezed out of view and the screen can look frozen while the keyboard is up.
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.screen, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.titles}>
          <AppText variant="title" accessibilityRole="header" numberOfLines={1}>
            {title}
          </AppText>
          {subtitle && (
            <AppText variant="small" color="textMuted" numberOfLines={1}>
              {subtitle}
            </AppText>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={onClose}
          style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
          <AppText variant="label" color="primary">
            {closeLabel}
          </AppText>
        </Pressable>
      </View>
      {top}
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        {children}
      </ScrollView>
      {footer && (
        <View
          style={[styles.footer, { borderTopColor: colors.line, paddingBottom: insets.bottom + space.l }]}>
          {footer}
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    minHeight: 64,
    paddingLeft: space.xl,
    paddingVertical: space.s,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.m,
  },
  titles: { flexShrink: 1 },
  close: { minHeight: 48, justifyContent: 'center', paddingHorizontal: space.xl, flexShrink: 0 },
  pressed: { opacity: 0.6 },
  content: { flexGrow: 1, paddingHorizontal: space.xl, paddingBottom: space.xl, gap: space.m },
  footer: { borderTopWidth: 1, paddingHorizontal: space.xl, paddingTop: space.m, gap: 10 },
});
