import { isAuthRetryableFetchError } from '@supabase/supabase-js';
import { useQueryClient } from '@tanstack/react-query';
import { createContext, use, useEffect, useState, type PropsWithChildren } from 'react';

import { supabase } from '@/lib/supabase';

type SessionValue = {
  /** 'offline': there is a saved login, but it could not be renewed without internet. */
  status: 'loading' | 'signedOut' | 'offline' | 'signedIn';
  userId: string | null;
  retry: () => void;
  signOut: () => Promise<void>;
};

type SessionState = Pick<SessionValue, 'status' | 'userId'>;

const SessionContext = createContext<SessionValue | null>(null);

async function readSession(): Promise<SessionState> {
  const { data, error } = await supabase.auth.getSession();
  if (data.session) return { status: 'signedIn', userId: data.session.user.id };
  return { status: isAuthRetryableFetchError(error) ? 'offline' : 'signedOut', userId: null };
}

export function SessionProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();
  const [state, setState] = useState<SessionState>({ status: 'loading', userId: null });

  useEffect(() => {
    void readSession().then(setState);
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      // The first event cannot tell "no login" from "no internet", so readSession() decides that one.
      if (event === 'INITIAL_SESSION') return;
      setState(session ? { status: 'signedIn', userId: session.user.id } : { status: 'signedOut', userId: null });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut({ scope: 'local' });
    // The next person on this phone must not see the last one's numbers.
    queryClient.clear();
  };

  return (
    <SessionContext value={{ ...state, retry: () => void readSession().then(setState), signOut }}>{children}</SessionContext>
  );
}

export function useSession(): SessionValue {
  const value = use(SessionContext);
  if (!value) throw new Error('useSession needs SessionProvider');
  return value;
}
