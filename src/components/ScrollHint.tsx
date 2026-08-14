import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme';

/**
 * Bottom fade + "SCROLLS ↓" pill, absolutely positioned over the bottom of a
 * scroll container. Marks screens that are known to overflow the viewport
 * (per the v2 mockup fix) so the scrolling is an explicit, designed
 * affordance rather than something a user has to discover by accident.
 * `pointerEvents="none"` so it never blocks touches to content underneath.
 */
export function ScrollHint() {
  const theme = useTheme();

  return (
    <View pointerEvents="none" style={styles.wrap}>
      <LinearGradient colors={['transparent', theme.colors.bg]} style={StyleSheet.absoluteFill} />
      <View style={[styles.pill, { backgroundColor: theme.colors.card, borderColor: theme.colors.line }]}>
        <Text style={[styles.label, { color: theme.colors.sub }]}>SCROLLS ↓</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 44,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  pill: {
    borderWidth: 1,
    borderRadius: 99,
    paddingVertical: 2,
    paddingHorizontal: 10,
    marginBottom: 4,
  },
  label: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
});
