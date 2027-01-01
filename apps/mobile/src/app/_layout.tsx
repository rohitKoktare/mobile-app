import { Mukta_400Regular } from '@expo-google-fonts/mukta/400Regular';
import { Mukta_600SemiBold } from '@expo-google-fonts/mukta/600SemiBold';
import { Mukta_700Bold } from '@expo-google-fonts/mukta/700Bold';
import { focusManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState, Platform, useColorScheme, View } from 'react-native';

import { LoadProblem } from '@/components/load-problem';
import { isOffline } from '@/lib/is-offline';
import { LanguageProvider } from '@/providers/language';
import { SessionProvider, useSession } from '@/providers/session';
import { ShopProvider } from '@/providers/shop';
import { useColors } from '@/theme';

void SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Say "no internet" straight away instead of waiting quietly for it to come back.
      networkMode: 'always',
      retry: (failures, error) => failures < 2 && !isOffline(error),
    },
  },
});

// Refresh old numbers when the app comes back on screen.
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => focusManager.setFocused(state === 'active'));
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <SessionProvider>
          <ShopProvider>
            <Screens />
          </ShopProvider>
        </SessionProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

function Screens() {
  const colors = useColors();
  const base = useColorScheme() === 'dark' ? DarkTheme : DefaultTheme;
  const { status, retry } = useSession();
  const [fontsLoaded, fontsFailed] = useFonts({ Mukta_400Regular, Mukta_600SemiBold, Mukta_700Bold });
  const ready = status !== 'loading' && (fontsLoaded || fontsFailed !== null);

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  if (!ready) return null;
  if (status === 'offline') {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <LoadProblem offline onRetry={retry} />
      </View>
    );
  }

  return (
    <ThemeProvider
      value={{
        ...base,
        colors: { ...base.colors, background: colors.background, primary: colors.primary, text: colors.text },
      }}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={status === 'signedIn'}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="new-bill" options={{ presentation: 'fullScreenModal' }} />
          <Stack.Screen name="add-stock" options={{ presentation: 'fullScreenModal' }} />
          <Stack.Screen name="labels" options={{ presentation: 'fullScreenModal' }} />
          <Stack.Screen name="bills/index" />
          <Stack.Screen name="bills/[id]" />
          <Stack.Screen name="bills/return" options={{ presentation: 'fullScreenModal' }} />
          <Stack.Screen name="credit-notes/[id]" />
          <Stack.Screen name="customers/[id]" />
          <Stack.Screen name="customers/pay" />
          <Stack.Screen name="customers/report" />
          <Stack.Screen name="stock/[id]" />
          <Stack.Screen name="vendors/[id]" />
          <Stack.Screen name="vendors/pay" />
          <Stack.Screen name="settings/index" />
          <Stack.Screen name="settings/shop" />
          <Stack.Screen name="staff/index" />
          <Stack.Screen name="staff/add" />
          <Stack.Screen name="staff/[id]" />
          <Stack.Screen name="purchase-costs/index" />
          <Stack.Screen name="purchase-costs/[id]" />
          <Stack.Screen name="purchases/[id]" />
          <Stack.Screen name="account" options={{ presentation: 'formSheet', sheetAllowedDetents: [0.6, 1] }} />
        </Stack.Protected>
        <Stack.Protected guard={status === 'signedOut'}>
          <Stack.Screen name="sign-in" />
        </Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
}
