import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { AuthStackParamList } from '../../app/types';
import { useTheme } from '../../theme';
import { isValidEmail } from './isValidEmail';

type SignInScreenProps = NativeStackScreenProps<AuthStackParamList, 'SignIn'>;

const COMING_SOON = 'Coming soon — tap Start now on the previous screen to begin without an account.';

export default function SignInScreen({ navigation }: SignInScreenProps) {
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const emailValid = isValidEmail(email);
  const onFilled = theme.scheme === 'light' ? theme.colors.bg : theme.colors.ink;

  useEffect(() => {
    if (!toast) return;
    const handle = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(handle);
  }, [toast]);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.body}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            hitSlop={8}
            onPress={() => navigation.goBack()}
            style={styles.back}
          >
            <Text style={[theme.type.sub, { color: theme.colors.sub }]}>‹ Back</Text>
          </Pressable>
          <Text style={[theme.type.h1, { color: theme.colors.ink }]}>Welcome back</Text>
          <Text style={[theme.type.sub, { color: theme.colors.sub }]}>
            Sign in and your logs come with you.
          </Text>
          <Text style={[theme.type.label, styles.fieldLabel, { color: theme.colors.sub }]}>
            Email
          </Text>
          <TextInput
            accessibilityLabel="Email"
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            keyboardType="email-address"
            placeholder="you@example.com"
            placeholderTextColor={theme.colors.sub}
            value={email}
            onChangeText={setEmail}
            style={[
              styles.input,
              {
                backgroundColor: theme.colors.bg,
                borderColor: theme.colors.line,
                color: theme.colors.ink,
              },
            ]}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Email me a sign-in link"
            accessibilityState={{ disabled: !emailValid }}
            disabled={!emailValid}
            onPress={() => setToast(COMING_SOON)}
            style={[
              styles.primaryButton,
              {
                backgroundColor: theme.colors.primary,
                opacity: emailValid ? 1 : 0.45,
              },
            ]}
          >
            <Text style={[theme.type.body, styles.primaryLabel, { color: onFilled }]}>
              Email me a sign-in link
            </Text>
          </Pressable>
          <Text style={[theme.type.sub, styles.center, { color: theme.colors.sub }]}>
            No passwords to remember — we send a magic link.
          </Text>
          <View style={styles.dividerRow}>
            <View style={[styles.divider, { backgroundColor: theme.colors.line }]} />
            <Text style={[theme.type.sub, { color: theme.colors.sub }]}>or</Text>
            <View style={[styles.divider, { backgroundColor: theme.colors.line }]} />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Use a password instead"
            onPress={() => setToast(COMING_SOON)}
            style={[
              styles.ghostButton,
              { backgroundColor: theme.colors.card, borderColor: theme.colors.primary },
            ]}
          >
            <Text style={[theme.type.body, styles.ghostLabel, { color: theme.colors.primary }]}>
              Use a password instead
            </Text>
          </Pressable>
          <View style={styles.grow} />
          {toast ? (
            <View
              accessibilityLiveRegion="polite"
              style={[styles.toast, { backgroundColor: theme.colors.primarySoft }]}
            >
              <Text style={[theme.type.sub, { color: theme.colors.primary, textAlign: 'center' }]}>
                {toast}
              </Text>
            </View>
          ) : null}
          <Text style={[theme.type.footnote, styles.footnote, { color: theme.colors.sub }]}>
            New here? Go back and tap "Start now" — you don't need an account to begin.
          </Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  body: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  back: {
    minHeight: 44,
    justifyContent: 'center',
    alignSelf: 'flex-start',
    paddingRight: 12,
  },
  fieldLabel: {
    marginTop: 8,
  },
  input: {
    minHeight: 44,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 13,
  },
  primaryButton: {
    minHeight: 44,
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  primaryLabel: {
    fontWeight: '700',
    fontSize: 15,
  },
  ghostButton: {
    minHeight: 44,
    borderRadius: 18,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  ghostLabel: {
    fontWeight: '700',
    fontSize: 14,
  },
  center: {
    textAlign: 'center',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginVertical: 10,
  },
  divider: {
    flex: 1,
    height: 1,
  },
  grow: {
    flex: 1,
  },
  toast: {
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  footnote: {
    textAlign: 'center',
    paddingHorizontal: 8,
    paddingTop: 2,
  },
});
