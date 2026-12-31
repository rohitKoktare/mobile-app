import { useLocalSearchParams } from 'expo-router';

import { BillScreen } from '@/screens/bills/bill';

export default function BillRoute() {
  const { id, line, imei } = useLocalSearchParams<{ id: string; line?: string; imei?: string }>();
  return <BillScreen id={id} line={line} imei={imei} />;
}
