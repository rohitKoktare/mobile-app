import { Linking } from 'react-native';

/** Opens WhatsApp with the common message already written out. The person presses send. */
export function openPromo(phone: string, message: string): Promise<unknown> {
  const to = `91${phone.slice(-10)}`;
  return Linking.openURL(`https://wa.me/${to}?text=${encodeURIComponent(message)}`);
}
