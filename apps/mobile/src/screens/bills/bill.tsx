import { billActions, todayInIndia } from '@shop/shared';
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
import { billForReturn, loadBill, loadCreditNotes } from '@/screens/bills/queries';

/** One saved bill. `line` and `imei` come from a scanned IMEI and are handed on to Return items. */
export function BillScreen({ id, line, imei }: { id: string; line?: string; imei?: string }) {
  const { t } = useLanguage();
  const { member } = useShop();
  const queryClient = useQueryClient();
  const bill = useQuery({ queryKey: ['sales', id], queryFn: () => loadBill(id) });
  const notes = useQuery({ queryKey: ['sales', id, 'credit-notes'], queryFn: () => loadCreditNotes(id) });
  const cancel = useMutation({
    networkMode: 'always',
    mutationFn: async () => {
      await supabase.rpc('cancel_sale', { p_sale: id }).throwOnError();
    },
    onSuccess: () => queryClient.invalidateQueries(),
  });
  const actions =
    bill.data && notes.data && member
      ? billActions(billForReturn(bill.data, notes.data), member.role, todayInIndia())
      : null;

  return (
    <Screen
      title={t('msg.bill')}
      closeLabel={t('common.back')}
      onClose={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
      <BillView id={id} />
      {actions?.canReturn && (
        <Button
          label={t('bill.return')}
          onPress={() => router.push({ pathname: '/bills/return', params: { id, line, imei } })}
        />
      )}
      {actions?.returnBlock && (
        <AppText color="textMuted">{t(actions.returnBlock === 'tooLate' ? 'bill.tooLate' : 'bill.askOwner')}</AppText>
      )}
      {cancel.isError && <AppText color="due">{t(saveError(cancel.error).key)}</AppText>}
      {actions?.canCancel && (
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
