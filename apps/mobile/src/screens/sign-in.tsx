import { loginEmail, toMobileNumber, type TextKey } from '@shop/shared';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View, type TextInputInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { LanguageButton } from '@/components/language-button';
import { TextField } from '@/components/text-field';
import { isOffline } from '@/lib/is-offline';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/providers/language';
import { space, useColors } from '@/theme';

type Problems = { mobile?: TextKey; password?: TextKey; form?: TextKey };

export function SignIn() {
  const { t } = useLanguage();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const passwordField = useRef<TextInputInstance>(null);
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [problems, setProblems] = useState<Problems>({});
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (busy) return;
    const number = toMobileNumber(mobile);
    if (!number || !password) {
      setProblems({
        mobile: number ? undefined : 'signIn.badMobile',
        password: password ? undefined : 'signIn.noPassword',
      });
      return;
    }
    setProblems({});
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: loginEmail(number), password });
    setBusy(false);
    // On success the session changes and the app moves to Home by itself.
    if (!error) return;
    if (error.code === 'invalid_credentials') setProblems({ form: 'signIn.wrong' });
    else if (error.status === 429) setProblems({ form: 'signIn.tooMany' });
    else setProblems({ form: isOffline(error) ? 'state.offline' : 'state.failed' });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + space.s, paddingBottom: insets.bottom + space.xl },
        ]}>
        <View style={styles.header}>
          <LanguageButton />
        </View>
        <View style={styles.form}>
          <AppText variant="title" accessibilityRole="header">
            {t('signIn.title')}
          </AppText>
          <TextField
            label={t('signIn.mobile')}
            before="+91"
            value={mobile}
            onChangeText={setMobile}
            error={problems.mobile && t(problems.mobile)}
            keyboardType="phone-pad"
            autoComplete="username"
            textContentType="username"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => passwordField.current?.focus()}
          />
          <TextField
            ref={passwordField}
            label={t('signIn.password')}
            value={password}
            onChangeText={setPassword}
            error={problems.password && t(problems.password)}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={submit}
            after={
              <Pressable
                accessibilityRole="button"
                onPress={() => setShowPassword(!showPassword)}
                style={({ pressed }) => [styles.show, pressed && styles.pressed]}>
                <AppText variant="label" color="primary">
                  {t(showPassword ? 'signIn.hidePassword' : 'signIn.showPassword')}
                </AppText>
              </Pressable>
            }
          />
          {problems.form && (
            <AppText color="due" accessibilityLiveRegion="assertive">
              {t(problems.form)}
            </AppText>
          )}
          <Button look="main" label={t(busy ? 'signIn.busy' : 'signIn.submit')} busy={busy} onPress={submit} />
          <AppText variant="small" color="textMuted">
            {t('signIn.forgot')}
          </AppText>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: space.xl },
  header: { flexDirection: 'row', justifyContent: 'flex-end' },
  form: { flexGrow: 1, justifyContent: 'center', gap: space.l },
  show: { minHeight: 48, justifyContent: 'center', paddingHorizontal: space.l },
  pressed: { opacity: 0.6 },
});
