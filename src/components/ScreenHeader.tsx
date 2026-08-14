import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme';

export interface ScreenHeaderProps {
  title: string;
  onBack?: () => void;
  backLabel?: string;
  /** e.g. "2 of 5" */
  stepLabel?: string;
  /** Rendered to the right of the title (e.g. a badge). */
  right?: ReactNode;
}

/**
 * Back/step-counter on one row, then the title alone on its own full-width
 * line below it. This is the fix for a real bug hit during design review:
 * squeezing the title between a back link and a step counter on one row let
 * a longer title ("School & home life") wrap to two lines and collide with
 * the step counter on a real device. Always use this instead of composing
 * the header by hand.
 */
export function ScreenHeader({ title, onBack, backLabel = 'Back', stepLabel, right }: ScreenHeaderProps) {
  const theme = useTheme();
  const hasMetaRow = !!onBack || !!stepLabel;

  return (
    <View style={styles.wrap}>
      {hasMetaRow ? (
        <View style={styles.metaRow}>
          {onBack ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={backLabel}
              onPress={onBack}
              hitSlop={8}
            >
              <Text style={[styles.meta, { color: theme.colors.sub }]}>‹ {backLabel}</Text>
            </Pressable>
          ) : (
            <View />
          )}
          {stepLabel ? <Text style={[styles.meta, { color: theme.colors.sub }]}>{stepLabel}</Text> : <View />}
        </View>
      ) : null}
      <View style={styles.titleRow}>
        <Text style={[styles.title, { color: theme.colors.ink }]}>{title}</Text>
        {right}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 2,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  meta: {
    fontSize: 13.5,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
  },
});
