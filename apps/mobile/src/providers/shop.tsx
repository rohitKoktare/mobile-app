import { useQuery } from '@tanstack/react-query';
import { createContext, use, useState, type PropsWithChildren } from 'react';

import { supabase } from '@/lib/supabase';
import { useSession } from '@/providers/session';

type Member = { businessId: string; name: string; role: 'owner' | 'staff'; shops: { id: string; name: string }[] };

type ShopValue = {
  /** undefined while loading, null when this login is not linked to a business. */
  member: Member | null | undefined;
  error: unknown;
  retry: () => void;
  /** null means all shops, which only an owner with more than one shop can pick. */
  shopId: string | null;
  chooseShop: (id: string | null) => void;
};

const ShopContext = createContext<ShopValue | null>(null);
const saved = 'shop';
const all = 'all';

async function loadMember(userId: string): Promise<Member | null> {
  const [staff, shops] = await Promise.all([
    supabase.from('staff').select('business_id, name, role').eq('user_id', userId).eq('active', true).maybeSingle().throwOnError(),
    supabase.from('shops').select('id, name').eq('active', true).order('name').throwOnError(),
  ]);
  if (!staff.data || shops.data.length === 0) return null;
  const { business_id: businessId, name, role } = staff.data;
  return { businessId, name, role, shops: shops.data };
}

export function ShopProvider({ children }: PropsWithChildren) {
  const { userId } = useSession();
  const [chosen, setChosen] = useState(() => localStorage.getItem(saved));
  const query = useQuery({
    queryKey: ['member', userId],
    queryFn: () => loadMember(userId!),
    enabled: userId !== null,
  });

  const member = query.data;
  const canPickAll = member?.role === 'owner' && member.shops.length > 1;
  const known = member?.shops.find((shop) => shop.id === chosen);
  const shopId = chosen === all && canPickAll ? null : (known ?? member?.shops[0])?.id ?? null;

  const chooseShop = (id: string | null) => {
    localStorage.setItem(saved, id ?? all);
    setChosen(id ?? all);
  };

  return (
    <ShopContext value={{ member, error: query.error, retry: () => void query.refetch(), shopId, chooseShop }}>
      {children}
    </ShopContext>
  );
}

export function useShop(): ShopValue {
  const value = use(ShopContext);
  if (!value) throw new Error('useShop needs ShopProvider');
  return value;
}
