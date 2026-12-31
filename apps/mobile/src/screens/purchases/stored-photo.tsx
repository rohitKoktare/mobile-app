import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { PhotoButtons } from '@/components/photo-buttons';
import { billPhotoLink, uploadBillPhoto, type BillPhoto } from '@/lib/bill-photo';
import { isOffline } from '@/lib/is-offline';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/providers/language';
import { useShop } from '@/providers/shop';
import { radius, space, useColors } from '@/theme';

/** A saved vendor bill's photo, for the owner: open it, or add one / replace an unreadable one. */
export function StoredBillPhoto({ purchaseId, path }: { purchaseId: string; path: string | null }) {
  const { t } = useLanguage();
  const colors = useColors();
  const { member } = useShop();
  const queryClient = useQueryClient();
  // Hidden until asked for, so opening a bill does not spend mobile data on the picture.
  const [show, setShow] = useState(false);
  const [picture, setPicture] = useState<'loading' | 'shown' | 'failed'>('loading');
  // Kept after a failed attach, so trying again sends the same photo and saves it once.
  const [failedPhoto, setFailedPhoto] = useState<BillPhoto | null>(null);

  const link = useQuery({
    queryKey: ['bill-photo', path],
    queryFn: () => billPhotoLink(path!),
    enabled: show && path !== null,
    // A link lasts an hour; a new one would download the same picture again.
    staleTime: 50 * 60_000,
  });
  const attach = useMutation({
    networkMode: 'always',
    mutationFn: async (photo: BillPhoto) => {
      const photoPath = await uploadBillPhoto(member!.businessId, photo);
      await supabase.rpc('set_purchase_photo', { p: { purchaseId, photoPath } }).throwOnError();
    },
    onMutate: () => setFailedPhoto(null),
    onError: (_error, photo) => setFailedPhoto(photo),
    onSuccess: () => {
      setShow(true);
      setPicture('loading');
      return queryClient.invalidateQueries({ queryKey: ['purchases', purchaseId] });
    },
  });

  const retryPicture = () => {
    setPicture('loading');
    void link.refetch();
  };

  return (
    <View style={styles.wrap}>
      {path ? (
        <Button label={t(show ? 'costs.hidePhoto' : 'costs.showPhoto')} onPress={() => setShow(!show)} />
      ) : (
        <AppText color="textMuted">{t('photo.none')}</AppText>
      )}
      {show && path && (link.isPending || (link.data && picture === 'loading')) && (
        <ActivityIndicator color={colors.primary} accessibilityLabel={t('state.loading')} />
      )}
      {show && link.data && picture !== 'failed' && (
        <Image
          key={link.data}
          source={{ uri: link.data, cacheKey: path ?? undefined }}
          contentFit="contain"
          accessible
          accessibilityLabel={t('stock.photo')}
          onLoad={() => setPicture('shown')}
          onError={() => setPicture('failed')}
          style={[styles.photo, { backgroundColor: colors.surface }]}
        />
      )}
      {show && (link.isError || picture === 'failed') && (
        <View style={styles.problem} accessibilityLiveRegion="polite">
          <AppText color="due">{t(link.isError && isOffline(link.error) ? 'state.offline' : 'state.failed')}</AppText>
          <Button label={t('state.retry')} onPress={retryPicture} />
        </View>
      )}
      {(!path || show) && (
        <>
          {path && (
            <AppText variant="label" color="textMuted">
              {t('photo.replace')}
            </AppText>
          )}
          <PhotoButtons onPhoto={(photo) => attach.mutate(photo)} busy={attach.isPending} />
        </>
      )}
      {attach.isError && failedPhoto && (
        <View style={styles.problem} accessibilityLiveRegion="assertive">
          <AppText color="due">{t(isOffline(attach.error) ? 'state.offline' : 'error.notSaved')}</AppText>
          <Button label={t('state.retry')} busy={attach.isPending} onPress={() => attach.mutate(failedPhoto)} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.m },
  photo: { width: '100%', height: 420, borderRadius: radius.field },
  problem: { gap: space.s },
});
