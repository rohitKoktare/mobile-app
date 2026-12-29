import { cleanCode } from '@shop/shared';
import { CameraView, useCameraPermissions, type BarcodeType } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { useIsFocused } from 'expo-router';
import { useRef, useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { useLanguage } from '@/providers/language';
import { radius, space, useColors } from '@/theme';

/** Shop barcodes, IMEI labels on phone boxes, and the QR labels this app makes. */
const barcodeTypes: BarcodeType[] = ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'qr', 'datamatrix'];
const sameCodePause = 2000;

/** Live camera that reports each code once, with a small buzz. Every screen that uses it also lets you type. */
export function Scanner({ hint, onCode, height = 220 }: {
  hint: string;
  onCode: (code: string) => void;
  height?: number;
}) {
  const { t } = useLanguage();
  const colors = useColors();
  const focused = useIsFocused();
  const [permission, ask] = useCameraPermissions();
  const [light, setLight] = useState(false);
  /** When each code was last in view. */
  const seen = useRef(new Map<string, number>());

  const scanned = (raw: string) => {
    const code = cleanCode(raw);
    const now = Date.now();
    // Long codes are web links and warranty texts on the box, not product codes.
    if (!code || code.length > 40) return;
    // A code counts again only after it has been out of view for a while, even with other codes beside it.
    const before = seen.current.get(code);
    seen.current.set(code, now);
    if (before !== undefined && now - before < sameCodePause) return;
    if (Platform.OS !== 'web') void Haptics.selectionAsync();
    onCode(code);
  };

  if (!permission) return <View style={[styles.box, { height, backgroundColor: colors.surface }]} />;
  if (!permission.granted) {
    return (
      <View style={[styles.box, styles.ask, { minHeight: height, backgroundColor: colors.surface }]}>
        <AppText style={styles.center}>{t('camera.ask')}</AppText>
        {permission.canAskAgain ? (
          <Button label={t('camera.allow')} onPress={ask} />
        ) : (
          <Button label={t('camera.settings')} onPress={() => void Linking.openSettings()} />
        )}
      </View>
    );
  }
  return (
    <View style={[styles.box, { height }]}>
      {/* Only one camera can run at a time, so it stops when another screen covers this one. */}
      {focused && (
        <CameraView
          style={StyleSheet.absoluteFill}
          enableTorch={light}
          barcodeScannerSettings={{ barcodeTypes }}
          onBarcodeScanned={({ data }) => scanned(data)}
        />
      )}
      <View style={styles.bar}>
        <AppText variant="small" style={styles.hint}>
          {hint}
        </AppText>
        <Pressable accessibilityRole="button" onPress={() => setLight(!light)} style={styles.light}>
          <AppText variant="label" style={styles.white}>
            {t(light ? 'camera.lightOff' : 'camera.lightOn')}
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    marginHorizontal: space.xl,
    marginBottom: space.m,
    borderRadius: radius.button,
    overflow: 'hidden',
    backgroundColor: '#000000',
    justifyContent: 'flex-end',
  },
  ask: { justifyContent: 'center', padding: space.xl, gap: space.m },
  center: { textAlign: 'center' },
  // White on black over the camera picture, in both light and dark mode.
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    paddingLeft: space.m,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
  },
  hint: { flex: 1, color: '#ffffff', paddingVertical: space.s },
  light: { minHeight: 48, justifyContent: 'center', paddingHorizontal: space.m },
  white: { color: '#ffffff' },
});
