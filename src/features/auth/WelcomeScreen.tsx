import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../../app/providers/AuthProvider';
import type { AuthStackParamList } from '../../app/types';
import { useTheme } from '../../theme';
import { authErrorMessage } from './authErrorMessage';

type WelcomeScreenProps = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

export default function WelcomeScreen({ navigation }: WelcomeScreenProps) {
  const theme = useTheme();
  const { signInAnonymously } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onFilled = theme.scheme === 'light' ? theme.colors.bg : theme.colors.ink;

  async function handleStart() {
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      await signInAnonymously();
    } catch (caught) {
      setError(authErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]}>
      <View style={styles.body}>
        <View style={styles.grow} />
        <View
          accessibilityRole="image"
          accessibilityLabel="Remission"
          style={[styles.mark, { backgroundColor: theme.colors.goodSoft }]}
        >
          <View style={[styles.markLeaf, { backgroundColor: theme.colors.good }]} />
        </View>
        <Text style={[theme.type.h1, styles.center, { color: theme.colors.ink }]}>Remission</Text>
        <Text style={[theme.type.sub, styles.pitch, { color: theme.colors.sub }]}>
          Your IBD companion. Track how you feel, spot your patterns, and show your doctor what's
          really going on.
        </Text>
        <View style={styles.grow} />
        {error ? (
          <Text
            accessibilityLiveRegion="polite"
            style={[theme.type.sub, styles.error, { color: theme.severity.flare }]}
          >
            {error}
          </Text>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Start now — no account needed"
          accessibilityState={{ disabled: loading, busy: loading }}
          disabled={loading}
          onPress={handleStart}
          style={[
            styles.primaryButton,
            { backgroundColor: theme.colors.good, opacity: loading ? 0.7 : 1 },
          ]}
        >
          {loading ? (
            <ActivityIndicator color={onFilled} />
          ) : (
            <Text style={[theme.type.body, styles.primaryLabel, { color: onFilled }]}>
              Start now — no account needed
            </Text>
          )}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="I already have an account"
          accessibilityState={{ disabled: loading }}
          disabled={loading}
          onPress={() => navigation.navigate('SignIn')}
          style={[
            styles.ghostButton,
            { backgroundColor: theme.colors.card, borderColor: theme.colors.primary },
          ]}
        >
          <Text style={[theme.type.body, styles.ghostLabel, { color: theme.colors.primary }]}>
            I already have an account
          </Text>
        </Pressable>
        <Text style={[theme.type.footnote, styles.footnote, { color: theme.colors.sub }]}>
          You can add an account later so your data is safe if you switch phones. Under 13? Ask a
          parent to help you set up.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  body: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  grow: {
    flex: 1,
  },
  mark: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  markLeaf: {
    width: 28,
    height: 36,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
  },
  center: {
    textAlign: 'center',
  },
  pitch: {
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  error: {
    textAlign: 'center',
    marginBottom: 4,
  },
  primaryButton: {
    minHeight: 44,
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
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
  footnote: {
    textAlign: 'center',
    paddingHorizontal: 8,
    paddingTop: 2,
  },
});
