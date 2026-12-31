import { useLocalSearchParams } from 'expo-router';

import { CreditNote } from '@/screens/credit-notes/credit-note';

export default function CreditNoteRoute() {
  const { id, saved } = useLocalSearchParams<{ id: string; saved?: string }>();
  return <CreditNote id={id} justSaved={saved === '1'} />;
}
