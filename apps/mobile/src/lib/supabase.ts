import 'expo-sqlite/localStorage/install';

import type { Database } from '@shop/shared';
import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';
import { AppState, Platform } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) throw new Error('Copy apps/mobile/.env.example to .env.local and fill it in');
// A shop build pointed at a laptop would start, then fail on every screen. Stop at once instead.
if (!__DEV__ && !url.startsWith('https://')) throw new Error('This build has no live server address. Set EXPO_PUBLIC_SUPABASE_URL for the production build.');

/** While developing, 127.0.0.1 on a phone means the phone itself, so use the laptop Expo is running on. */
function reachableUrl(address: string): string {
  const laptop = Constants.expoConfig?.hostUri?.split(':')[0];
  if (!__DEV__ || Platform.OS === 'web' || !laptop) return address;
  return address.replace(/127\.0\.0\.1|localhost/, laptop);
}

export const supabase = createClient<Database>(reachableUrl(url), key, {
  auth: { storage: localStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
});

// Keep the login fresh only while the app is on screen.
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
