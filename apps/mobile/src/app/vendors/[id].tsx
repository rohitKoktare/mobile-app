import { useLocalSearchParams } from 'expo-router';

import { VendorDetail } from '@/screens/vendors/detail';

export default function VendorDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <VendorDetail id={id} />;
}
