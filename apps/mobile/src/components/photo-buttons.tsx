import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { pickBillPhoto, type BillPhoto } from '@/lib/bill-photo';
import { useLanguage } from '@/providers/language';
import { space } from '@/theme';

/** Photograph a vendor bill with the camera, or choose a picture of it from the gallery. */
export function PhotoButtons({ onPhoto, busy = false }: { onPhoto: (photo: BillPhoto) => void; busy?: boolean }) {
  const { t } = useLanguage();
  const [working, setWorking] = useState(false);
  const [problem, setProblem] = useState<'refused' | 'blocked' | 'failed' | null>(null);

  const pick = async (from: 'camera' | 'gallery') => {
    setProblem(null);
    setWorking(true);
    try {
      const photo = await pickBillPhoto(from);
      if (photo === 'refused' || photo === 'blocked') setProblem(photo);
      else if (photo) onPhoto(photo);
    } catch {
      setProblem('failed');
    } finally {
      setWorking(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <View style={styles.half}>
          <Button
            label={t('photo.take')}
            icon={{ ios: 'camera', android: 'photo_camera', web: 'photo_camera' }}
            busy={busy || working}
            onPress={() => void pick('camera')}
          />
        </View>
        <View style={styles.half}>
          <Button
            label={t('photo.gallery')}
            icon={{ ios: 'photo.on.rectangle', android: 'photo_library', web: 'photo_library' }}
            busy={busy || working}
            onPress={() => void pick('gallery')}
          />
        </View>
      </View>
      {problem && (
        <AppText color="due" accessibilityLiveRegion="assertive">
          {t(problem === 'failed' ? 'photo.failed' : 'photo.cameraAsk')}
        </AppText>
      )}
      {problem === 'blocked' && <Button label={t('camera.settings')} onPress={() => void Linking.openSettings()} />}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.s },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
});
