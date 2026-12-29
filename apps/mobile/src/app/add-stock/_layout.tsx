import { Stack } from 'expo-router';

import { DraftProvider } from '@/screens/add-stock/draft';

export default function AddStockLayout() {
  return (
    <DraftProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </DraftProvider>
  );
}
