import { useLocalSearchParams } from 'expo-router';

import { PurchaseBill } from '@/screens/purchases/bill';

export default function PurchaseBillRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PurchaseBill id={id} />;
}
