import { useLocalSearchParams } from 'expo-router';

import { EnterCost } from '@/screens/purchase-costs/enter-cost';

export default function EnterCostRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EnterCost id={id} />;
}
