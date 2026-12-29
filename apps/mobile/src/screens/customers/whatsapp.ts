import { reminderMessage, type Language } from '@shop/shared';
import { Linking } from 'react-native';

/** Opens WhatsApp with a pending-amount reminder written out. The person presses send. */
export function openReminder(
  customer: { name: string; phone: string | null; owedPaise: number; businessName: string },
  language: Language,
): Promise<unknown> {
  const message = reminderMessage(language, {
    customerName: customer.name,
    businessName: customer.businessName,
    owedPaise: customer.owedPaise,
  });
  const to = customer.phone ? `91${customer.phone.slice(-10)}` : '';
  return Linking.openURL(`https://wa.me/${to}?text=${encodeURIComponent(message)}`);
}
