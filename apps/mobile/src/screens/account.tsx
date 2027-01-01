import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { useLanguage } from '@/providers/language';
import { useSession } from '@/providers/session';
import { useShop } from '@/providers/shop';
import { space, useColors } from '@/theme';

export function Account() {
  const { t } = useLanguage();
  const { signOut } = useSession();
  const { member, shopId, chooseShop } = useShop();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  if (!member) return null;

  const choices: { id: string | null; name: string }[] = [...member.shops];
  if (member.role === 'owner' && member.shops.length > 1) choices.push({ id: null, name: t('account.allShops') });

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xl }]}>
      <AppText variant="title" accessibilityRole="header">
        {t('account.title')}
      </AppText>
      <AppText color="textMuted">
        {member.name}, {t(member.role === 'owner' ? 'account.owner' : 'account.staff')}
      </AppText>
      <View accessibilityRole="radiogroup" style={[styles.shops, { borderTopColor: colors.line }]}>
        {choices.map((choice) => {
          const chosen = choice.id === shopId;
          return (
            <Pressable
              key={choice.id ?? 'all'}
              accessibilityRole="radio"
              accessibilityState={{ checked: chosen }}
              onPress={() => {
                chooseShop(choice.id);
                router.back();
              }}
              style={({ pressed }) => [
                styles.shop,
                { borderBottomColor: colors.line },
                pressed && { backgroundColor: colors.surface },
              ]}>
              <AppText variant="row" color={chosen ? 'primary' : 'text'} style={styles.name}>
                {choice.name}
              </AppText>
              {chosen && (
                <SymbolView
                  name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                  size={24}
                  tintColor={colors.primary}
                />
              )}
            </Pressable>
          );
        })}
      </View>
      <View style={styles.actions}>
        {member.role === 'owner' && <Button label={t('set.open')} onPress={() => router.push('/settings')} />}
        {member.role === 'owner' && <Button label={t('staff.title')} onPress={() => router.push('/staff')} />}
        <Button label={t('account.signOut')} onPress={signOut} />
        <Button label={t('account.close')} onPress={() => router.back()} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.xl },
  shops: { marginTop: space.l, borderTopWidth: 1 },
  shop: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space.m, borderBottomWidth: 1 },
  name: { flex: 1 },
  actions: { marginTop: space.xxl, gap: 10 },
});
