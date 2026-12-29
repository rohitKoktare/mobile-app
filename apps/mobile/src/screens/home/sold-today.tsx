import { formatRupees } from '@shop/shared';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { useLanguage } from '@/providers/language';
import type { HomeSummary } from '@/screens/home/use-home-summary';
import { radius, space, useColors } from '@/theme';

/** Today's sales, and how much of it was cash, UPI or card, and udhaar. */
export function SoldToday({ summary }: { summary: HomeSummary }) {
  const { t } = useLanguage();
  const colors = useColors();
  const parts = [
    { key: 'cash', label: t('home.cash'), paise: summary.cashPaise, color: colors.barCash },
    { key: 'upi', label: t('home.upiCard'), paise: summary.upiCardPaise, color: colors.barUpiCard },
    { key: 'pending', label: t('home.pending'), paise: summary.pendingPaise, color: colors.barPending },
  ];

  return (
    <View>
      <View style={styles.heading}>
        <AppText color="textMuted">{t('home.soldToday')}</AppText>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/bills')}
          style={({ pressed }) => [styles.see, pressed && styles.pressed]}>
          <AppText variant="label" color="primary">
            {t('bills.see')}
          </AppText>
        </Pressable>
      </View>
      <AppText variant="hero" numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.3} style={styles.number}>
        {formatRupees(summary.soldPaise)}
      </AppText>
      {summary.bills === 0 ? (
        <AppText color="textMuted">{t('home.nothingSold')}</AppText>
      ) : (
        <>
          <View style={styles.bar} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {parts
              .filter((part) => part.paise > 0)
              .map((part) => (
                <View key={part.key} style={[styles.piece, { flexGrow: part.paise, backgroundColor: part.color }]} />
              ))}
          </View>
          <View style={styles.legend}>
            {parts.map((part) => (
              <View key={part.key} accessible style={styles.part}>
                <View style={styles.name}>
                  <View style={[styles.dot, { backgroundColor: part.color }]} />
                  <AppText variant="small" color="textMuted">
                    {part.label}
                  </AppText>
                </View>
                <AppText variant="button" style={styles.number}>
                  {formatRupees(part.paise)}
                </AppText>
              </View>
            ))}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.m },
  see: { minHeight: 48, justifyContent: 'center', paddingLeft: space.l },
  pressed: { opacity: 0.6 },
  number: { fontVariant: ['tabular-nums'] },
  bar: { flexDirection: 'row', gap: 2, height: 14, marginTop: space.s, borderRadius: radius.bar, overflow: 'hidden' },
  piece: { flexBasis: 0, minWidth: 4 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: space.l, paddingTop: space.s },
  part: { flexShrink: 0 },
  name: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 2 },
});
