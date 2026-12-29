import { NotReady } from '@/components/not-ready';
import { useLanguage } from '@/providers/language';

export default function CustomersRoute() {
  const { t } = useLanguage();
  return <NotReady title={t('tab.customers')} />;
}
