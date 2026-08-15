import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { RootStackParamList } from '../../app/types';
import { Card } from '../../components';
import { useTheme } from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'FlareInterstitial'>;

/** Wired when ST-401 (Breathing) ships. Hidden until then. */
const SHOW_BREATHE = false;
/** Wired when ST-403 (Emergency card) ships. Hidden until then. */
const SHOW_EMERGENCY_CARD = false;

/**
 * v2 Screen 09 — a short pause before the flare-flagged check-in
 * (BACKLOG ST-117). "Log my flare" replaces this screen so closing the
 * wizard returns to Main, not here.
 */
export default function FlareInterstitialScreen({ navigation }: Props) {
  const theme = useTheme();
  const onFilled = theme.scheme === 'light' ? theme.colors.bg : theme.colors.ink;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]} edges={['top', 'bottom']}>
      <View style={styles.headerRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={() => navigation.goBack()}
          hitSlop={8}
          style={styles.closeHit}
        >
          <Text style={[theme.type.sub, { color: theme.colors.flare }]}>✕</Text>
        </Pressable>
      </View>

      <View style={styles.body}>
        <View style={styles.grow} />

        <Card tone="flare" style={styles.empathy}>
          <Text style={[styles.headline, { color: theme.colors.flare }]}>Sorry you're feeling rough.</Text>
          <Text style={[theme.type.sub, styles.empathySub, { color: theme.colors.sub }]}>
            Let's get it logged fast — same 4 steps, and you can skip anything. Rest comes first.
          </Text>
        </Card>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Log my flare"
          onPress={() => navigation.replace('CheckInModal', { isFlare: true })}
          style={[styles.button, styles.coralButton, { backgroundColor: theme.colors.flare }]}
        >
          <Text style={[styles.coralLabel, { color: onFilled }]}>Log my flare</Text>
        </Pressable>

        {SHOW_BREATHE ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Breathe with me first"
            onPress={() => {
              /* ST-401 */
            }}
            style={[
              styles.button,
              styles.ghostButton,
              { backgroundColor: theme.colors.card, borderColor: theme.colors.sky },
            ]}
          >
            <Text style={[styles.ghostLabel, { color: theme.colors.sky }]}>Breathe with me first</Text>
          </Pressable>
        ) : null}

        <Card>
          <Text style={[theme.type.label, { color: theme.colors.flare }]}>Tell someone?</Text>
          <Text style={[theme.type.sub, styles.safetyCopy, { color: theme.colors.sub }]}>
            If you feel really bad — a lot of blood, can't keep water down, bad fever — tell an adult and call
            your GI team.
          </Text>
          {SHOW_EMERGENCY_CARD ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="View my emergency card"
              onPress={() => {
                /* ST-403 */
              }}
              style={styles.emergencyHit}
            >
              <Text style={[theme.type.sub, { color: theme.colors.flare, fontWeight: '600' }]}>
                View my emergency card ›
              </Text>
            </Pressable>
          ) : null}
        </Card>

        <View style={styles.grow} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  headerRow: {
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  closeHit: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  grow: {
    flex: 1,
  },
  empathy: {
    paddingVertical: 18,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  headline: {
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
  },
  empathySub: {
    marginTop: 4,
    textAlign: 'center',
  },
  button: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coralButton: {
    paddingVertical: 17,
    borderRadius: 20,
  },
  coralLabel: {
    fontWeight: '700',
    fontSize: 16.5,
  },
  ghostButton: {
    paddingVertical: 12,
    borderRadius: 18,
    borderWidth: 1.5,
  },
  ghostLabel: {
    fontWeight: '700',
    fontSize: 14,
  },
  safetyCopy: {
    marginTop: 3,
  },
  emergencyHit: {
    marginTop: 6,
    minHeight: 44,
    justifyContent: 'center',
  },
});
