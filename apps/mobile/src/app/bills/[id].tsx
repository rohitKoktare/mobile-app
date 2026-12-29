import { useLocalSearchParams } from 'expo-router';

import { BillScreen } from '@/screens/bills/bill';

export default function BillRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <BillScreen id={id} />;
}
