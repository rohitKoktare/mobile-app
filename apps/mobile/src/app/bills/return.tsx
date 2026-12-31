import { useLocalSearchParams } from 'expo-router';

import { ReturnItems } from '@/screens/bills/return';

export default function ReturnRoute() {
  const { id, line, imei } = useLocalSearchParams<{ id: string; line?: string; imei?: string }>();
  return <ReturnItems saleId={id} line={line} imei={imei} />;
}
