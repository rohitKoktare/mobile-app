import { Alert, Platform } from 'react-native';

/** Asks before something is lost. The browser has no Alert, so it uses its own box. */
export function confirm(words: { title: string; body: string; yes: string; no: string }, onYes: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${words.title}\n${words.body}`)) onYes();
    return;
  }
  Alert.alert(words.title, words.body, [
    { text: words.no, style: 'cancel' },
    { text: words.yes, style: 'destructive', onPress: onYes },
  ]);
}
