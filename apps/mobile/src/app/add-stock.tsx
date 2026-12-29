import { router } from 'expo-router';

import { NotReady } from '@/components/not-ready';
import { useLanguage } from '@/providers/language';

export default function AddStockRoute() {
  const { t } = useLanguage();
  return <NotReady title={t('home.addStock')} onBack={() => router.back()} />;
}
