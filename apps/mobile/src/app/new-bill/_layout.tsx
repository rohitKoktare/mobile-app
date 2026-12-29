import { Stack } from 'expo-router';

import { BillProvider } from '@/screens/new-bill/draft';

export default function NewBillLayout() {
  return (
    <BillProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </BillProvider>
  );
}
