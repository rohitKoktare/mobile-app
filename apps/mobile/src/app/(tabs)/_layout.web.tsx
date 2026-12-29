import type { TextKey } from '@shop/shared';
import type { Href } from 'expo-router';
import { TabList, Tabs, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { SymbolView, type AndroidSymbol } from 'expo-symbols';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { useLanguage } from '@/providers/language';
import { useColors } from '@/theme';

const tabs: { name: string; href: Href; label: TextKey; icon: AndroidSymbol }[] = [
  { name: 'index', href: '/', label: 'tab.home', icon: 'home' },
  { name: 'stock', href: '/stock', label: 'tab.stock', icon: 'inventory_2' },
  { name: 'customers', href: '/customers', label: 'tab.customers', icon: 'group' },
  { name: 'money', href: '/money', label: 'tab.money', icon: 'payments' },
];

/** Only for checking the app in a browser. Phones use the system tab bar in _layout.tsx. */
export default function WebTabLayout() {
  const { t } = useLanguage();
  const colors = useColors();
  return (
    <Tabs style={styles.screen}>
      <TabSlot style={styles.screen} />
      <TabList style={[styles.bar, { backgroundColor: colors.background, borderTopColor: colors.line }]}>
        {tabs.map((tab) => (
          <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
            <WebTab label={t(tab.label)} icon={tab.icon} />
          </TabTrigger>
        ))}
      </TabList>
    </Tabs>
  );
}

type WebTabProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'> & { label: string; icon: AndroidSymbol };

function WebTab({ label, icon, isFocused, ...props }: WebTabProps) {
  const colors = useColors();
  return (
    <Pressable {...props} accessibilityRole="tab" accessibilityState={{ selected: isFocused }} style={styles.tab}>
      <SymbolView name={{ web: icon }} size={24} tintColor={isFocused ? colors.primary : colors.textMuted} />
      <AppText variant="small" color={isFocused ? 'primary' : 'textMuted'}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { minHeight: 68, borderTopWidth: 1 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
