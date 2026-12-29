import { useLocalSearchParams } from 'expo-router';

import { StockDetail } from '@/screens/stock/detail';

export default function StockDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <StockDetail id={id} />;
}
