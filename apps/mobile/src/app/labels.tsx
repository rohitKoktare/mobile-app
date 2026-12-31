import { useLocalSearchParams } from 'expo-router';

import { Labels } from '@/screens/labels';

export default function LabelsRoute() {
  // A link that repeats ?items= gives a list; it is read as one list of items.
  const { items } = useLocalSearchParams<{ items?: string | string[] }>();
  return <Labels items={Array.isArray(items) ? items.join(',') : items} />;
}
