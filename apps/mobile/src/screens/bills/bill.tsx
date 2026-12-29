import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { confirm } from '@/lib/confirm';
import { saveError } from '@/lib/save-error';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/providers/language';
import { useShop } from '@/providers/shop';
import { BillView } from '@/screens/bills/bill-view';
import { loadBill } from '@/screens/bills/queries';

export function BillScreen({ id }: { id: string }) {
  const { t } = useLanguage();
  const { member } = useShop();
  const queryClient = useQueryClient();
  const bill = useQuery({ queryKey: ['sales', id], queryFn: () => loadBill(id) });
  const cancel = useMutation({
    networkMode: 'always',
    mutationFn: async () => {
      await supabase.rpc('cancel_sale', { p_sale: id }).throwOnError();
    },
    onSuccess: () => queryClient.invalidateQueries(),
  });
  const canCancel = member?.role === 'owner' && bill.data?.status === 'done';

  return (
    <Screen title={t('msg.bill')} closeLabel={t('common.back')} onClose={() => router.back()}>
      <BillView id={id} />
      {cancel.isError && <AppText color="due">{t(saveError(cancel.error).key)}</AppText>}
      {canCancel && (
        <Button
          label={t('bill.cancel')}
          busy={cancel.isPending}
          onPress={() =>
            confirm(
              { title: t('bill.cancelAsk'), body: t('bill.cancelHint'), yes: t('bill.cancelYes'), no: t('bill.cancelNo') },
              () => cancel.mutate(),
            )
          }
        />
      )}
    </Screen>
  );
}
