import type { ReactNode } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { radii, spacing, useTheme } from '../theme';

export type CardTone = 'default' | 'primary' | 'good' | 'maybe' | 'flare';

export interface CardProps {
  children: ReactNode;
  /** `default` = white card with a hairline border (`.card`); the others are
   * borderless soft-tinted cards (e.g. the "Today looks steady" banner). */
  tone?: CardTone;
  style?: StyleProp<ViewStyle>;
}

/** Matches `.card{background:var(--a-card); border:1px solid var(--a-line); border-radius:16px; padding:9px 12px}`. */
export function Card({ children, tone = 'default', style }: CardProps) {
  const theme = useTheme();

  const { bg, border } =
    tone === 'default'
      ? { bg: theme.colors.card, border: theme.colors.line }
      : {
          bg: {
            primary: theme.colors.primarySoft,
            good: theme.colors.goodSoft,
            maybe: theme.colors.maybeSoft,
            flare: theme.colors.flareSoft,
          }[tone],
          border: 'transparent',
        };

  return (
    <View style={[styles.card, { backgroundColor: bg, borderColor: border }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.card,
    borderWidth: 1,
    paddingVertical: spacing.sm + 1, // 9
    paddingHorizontal: spacing.md, // 12
  },
});
