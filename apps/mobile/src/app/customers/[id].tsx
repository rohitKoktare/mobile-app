import { useLocalSearchParams } from 'expo-router';

import { CustomerDetail } from '@/screens/customers/detail';

export default function CustomerDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <CustomerDetail id={id} />;
}
