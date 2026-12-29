import { NotReady } from '@/components/not-ready';
import { useLanguage } from '@/providers/language';

export default function StockRoute() {
  const { t } = useLanguage();
  return <NotReady title={t('tab.stock')} />;
}
