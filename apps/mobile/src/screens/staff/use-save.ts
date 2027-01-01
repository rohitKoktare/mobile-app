import { FunctionsHttpError } from '@supabase/supabase-js';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

/** Exactly what the server gets. Sent again with the same id after a lost answer, so it is saved once. */
export type NewStaff = { id: string; name: string; phone: string; shopId: string };

type Call =
  | { action: 'add'; staff: NewStaff; password: string }
  | { action: 'password'; staffId: string; password: string };

/** Logins are made by the `staff` Edge Function, as the database cannot make them. */
async function callStaff(body: Call) {
  const { error } = await supabase.functions.invoke('staff', { body });
  if (!error) return;
  // The function answers a refusal with { message }, the same names the database functions raise.
  if (error instanceof FunctionsHttpError) throw await (error.context as Response).json().catch(() => error);
  throw error;
}

/** Runs one save, then every screen reads again, as names and shops show in many places. */
function useSave<T>(save: (value: T) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    networkMode: 'always',
    mutationFn: save,
    onSuccess: () => queryClient.invalidateQueries(),
  });
}

export const useAddStaff = () =>
  useSave((p: { staff: NewStaff; password: string }) => callStaff({ action: 'add', ...p }));

export const useSetPassword = () =>
  useSave((p: { staffId: string; password: string }) => callStaff({ action: 'password', ...p }));

export const useSaveStaff = () =>
  useSave(async (p: { staffId: string; name: string; shopId: string }) => {
    await supabase.rpc('save_staff', { p }).throwOnError();
  });

export const useSetActive = () =>
  useSave(async (p: { staffId: string; active: boolean }) => {
    await supabase.rpc('set_staff_active', { p_staff: p.staffId, p_active: p.active }).throwOnError();
  });
