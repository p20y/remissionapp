import { StyleSheet, Text, View } from 'react-native';

import { radii, useTheme } from '../theme';

export type PillVariant = 'good' | 'maybe' | 'flare' | 'info';

export interface PillProps {
  label: string;
  variant: PillVariant;
}

/** Matches `.pill{font-size:12.5px; font-weight:700; padding:5px 11px; border-radius:99px}` and its `.yes/.no/.b` color variants. */
export function Pill({ label, variant }: PillProps) {
  const theme = useTheme();

  const { bg, fg } = {
    good: { bg: theme.colors.goodSoft, fg: theme.colors.good },
    maybe: { bg: theme.colors.maybeSoft, fg: theme.colors.maybe },
    flare: { bg: theme.colors.flareSoft, fg: theme.colors.flare },
    info: { bg: theme.colors.primarySoft, fg: theme.colors.primary },
  }[variant];

  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      <Text style={[styles.label, { color: fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    borderRadius: radii.pill,
    paddingVertical: 5,
    paddingHorizontal: 11,
    alignSelf: 'flex-start',
  },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
  },
});
