import { supabase } from '@/lib/supabase';

const columns = 'id, name, phone, active, shop_id, shops(name)';

/** Everyone the owner added: working first, then switched off. Owners are not listed, as they are not changed here. */
export async function loadStaff() {
  const { data } = await supabase
    .from('staff')
    .select(columns)
    .eq('role', 'staff')
    .order('active', { ascending: false })
    .order('name')
    .throwOnError();
  return data;
}

export async function loadStaffMember(id: string) {
  const { data } = await supabase.from('staff').select(columns).eq('id', id).eq('role', 'staff').single().throwOnError();
  return data;
}

export type StaffMember = Awaited<ReturnType<typeof loadStaffMember>>;
