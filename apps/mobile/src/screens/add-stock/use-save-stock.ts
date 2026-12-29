import { useMutation, useQueryClient } from '@tanstack/react-query';

import { readPaid } from '@/components/payment-section';
import { supabase } from '@/lib/supabase';
import { useShop } from '@/providers/shop';
import { draftTotals, type Draft } from '@/screens/add-stock/draft';

export type SavedStock = { pieces: number; labels: number; costMissing: boolean };

async function uploadPhoto(path: string, photo: NonNullable<Draft['photo']>) {
  const bytes = Uint8Array.from(atob(photo.base64), (letter) => letter.charCodeAt(0));
  const { error } = await supabase.storage
    .from('vendor-bills')
    .upload(path, bytes.buffer, { contentType: photo.mimeType });
  // "Duplicate" means an earlier try already sent this same photo.
  if (error && !/exists|duplicate/i.test(error.message)) throw error;
}

export function useSaveStock() {
  const queryClient = useQueryClient();
  const { member } = useShop();
  return useMutation({
    networkMode: 'always',
    mutationFn: async (draft: Draft): Promise<SavedStock> => {
      const bill = draft.kind === 'vendor_bill';
      const totals = draftTotals(draft);
      const paidPaise = bill && totals ? (readPaid(draft.paid, totals.totalPaise) ?? 0) : 0;
      const photoPath = bill && draft.photo ? `${member!.businessId}/${draft.photo.id}` : null;
      if (photoPath && draft.photo) await uploadPhoto(photoPath, draft.photo);

      const { vendor } = draft;
      const { data } = await supabase
        .rpc('add_stock', {
          p: {
            id: draft.id,
            shopId: draft.shopId,
            kind: draft.kind,
            ...(bill && {
              vendorId: vendor?.id ?? null,
              newVendor: vendor?.id === null ? { name: vendor.name, phone: vendor.phone, gstin: vendor.gstin } : null,
              billNumber: draft.billNumber.trim(),
              billDate: draft.billDate,
              withGst: draft.withGst,
              photoPath,
              paidPaise,
              method: paidPaise > 0 ? draft.method : null,
            }),
            totalPaise: totals?.totalPaise ?? null,
            items: draft.items.map((item) => ({
              productId: item.productId,
              newProduct: item.newProduct,
              costPaise: item.costPaise,
              ...(item.kind === 'phone' ? { imeis: item.imeis } : { quantity: item.quantity }),
            })),
          },
        })
        .throwOnError();
      return data as SavedStock;
    },
    // Stock, dues and vendors all changed, so every screen reads again.
    onSuccess: () => queryClient.invalidateQueries(),
  });
}
