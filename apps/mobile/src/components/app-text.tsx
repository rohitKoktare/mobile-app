import { Text, type TextProps } from 'react-native';

import { type, useColors, type Colors } from '@/theme';

type Props = TextProps & { variant?: keyof typeof type; color?: keyof Colors };

/** All text in the app. Grows with the phone's text size setting. */
export function AppText({ variant = 'body', color = 'text', style, ...props }: Props) {
  const colors = useColors();
  return <Text {...props} style={[type[variant], { color: colors[color] }, style]} />;
}
