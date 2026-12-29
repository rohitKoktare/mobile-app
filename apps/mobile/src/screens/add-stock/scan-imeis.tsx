import { cleanCode, isImei, type TextKey } from '@shop/shared';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Scanner } from '@/components/scanner';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { isOffline } from '@/lib/is-offline';
import { useLanguage } from '@/providers/language';
import { useDraft } from '@/screens/add-stock/draft';
import { findImeiProblem } from '@/screens/add-stock/imei-problem';
import { space, useColors } from '@/theme';

/** Scans phone after phone. Two IMEIs in a row belong to one phone, unless it is marked as having one. */
export function ScanImeis() {
  const { t } = useLanguage();
  const colors = useColors();
  const { draft, current, changeItem } = useDraft();
  const [typed, setTyped] = useState('');
  const [problem, setProblem] = useState<TextKey | null>(null);
  const checking = useRef(false);
  if (!current) return null;

  const add = async (code: string): Promise<boolean> => {
    if (checking.current) return false;
    checking.current = true;
    try {
      const others = draft.items.filter((item) => item.productId !== current.productId);
      const found = await findImeiProblem(code, [...others, current].flatMap((item) => item.imeis));
      setProblem(found);
      if (found) return false;
      changeItem((item) => {
        const last = item.imeis.at(-1);
        return item.imeiOpen && last
          ? { ...item, imeis: [...item.imeis.slice(0, -1), [...last, code]], imeiOpen: false }
          : { ...item, imeis: [...item.imeis, [code]], imeiOpen: true };
      });
      return true;
    } catch (error) {
      setProblem(isOffline(error) ? 'state.offline' : 'state.failed');
      return false;
    } finally {
      checking.current = false;
    }
  };

  // Phone boxes carry other barcodes too, so the camera quietly skips anything that is not an IMEI.
  const scanned = (code: string) => {
    if (isImei(code)) void add(code);
  };

  const addTyped = async () => {
    if (await add(cleanCode(typed).replace(/\D/g, ''))) setTyped('');
  };

  const phones = current.imeis.map((imeis, index) => ({ imeis, number: index + 1 })).reverse();
  return (
    <Screen
      title={t('imei.title')}
      subtitle={current.title || undefined}
      closeLabel={t('common.back')}
      onClose={() => router.back()}
      top={<Scanner hint={t('imei.hint')} onCode={scanned} />}
      footer={
        <>
          {current.imeiOpen && (
            <Button
              label={t('imei.onlyOne')}
              onPress={() => changeItem((item) => ({ ...item, imeiOpen: false }))}
            />
          )}
          <Button look="main" label={t('common.done')} onPress={() => router.back()} />
        </>
      }>
      <TextField
        label={t('imei.type')}
        value={typed}
        onChangeText={setTyped}
        keyboardType="number-pad"
        maxLength={18}
        error={problem && t(problem)}
        onSubmitEditing={() => void addTyped()}
        after={
          <Pressable accessibilityRole="button" onPress={() => void addTyped()} style={styles.textButton}>
            <AppText variant="label" color="primary">
              {t('imei.addTyped')}
            </AppText>
          </Pressable>
        }
      />
      <View>
        {phones.map(({ imeis, number }) => (
          <View key={imeis[0]} style={[styles.phone, { borderBottomColor: colors.line }]}>
            <View style={styles.numbers}>
              <AppText variant="row">
                {t('imei.phone')} {number}
              </AppText>
              {imeis.map((imei) => (
                <AppText key={imei} style={styles.imei}>
                  {imei}
                </AppText>
              ))}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${t('common.remove')}, ${t('imei.phone')} ${number}`}
              onPress={() =>
                changeItem((item) => ({
                  ...item,
                  imeis: item.imeis.filter((other) => other !== imeis),
                  imeiOpen: item.imeiOpen && item.imeis.at(-1) !== imeis,
                }))
              }
              style={styles.textButton}>
              <AppText variant="label" color="primary">
                {t('common.remove')}
              </AppText>
            </Pressable>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  phone: { flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: space.s, borderBottomWidth: 1 },
  numbers: { flex: 1 },
  imei: { fontVariant: ['tabular-nums'] },
  textButton: { minHeight: 48, justifyContent: 'center', paddingHorizontal: space.l },
});
