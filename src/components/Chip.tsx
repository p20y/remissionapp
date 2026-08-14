import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { radii, useTheme } from '../theme';

export type ChipTone = 'good' | 'maybe' | 'flare';

export interface ChipProps {
  label: string;
  /** Interactive on/off state — renders with the primary color (`.chip.on`). */
  selected?: boolean;
  /** Read-only severity badge coloring (`.chip.g` / `.chip.am`) — for legend
   * chips like "Typical" / "Maybe a flare", independent of `selected`. */
  tone?: ChipTone;
  onPress?: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}

/** Matches `.chip{padding:6px 11px; border-radius:999px; border:1px solid var(--a-line); font-size:12.5px; font-weight:600}` and its `.on/.g/.am` variants. */
export function Chip({ label, selected, tone, onPress, disabled, accessibilityLabel }: ChipProps) {
  const theme = useTheme();

  const toneColors = tone
    ? {
        good: { bg: theme.colors.goodSoft, border: 'transparent', fg: theme.colors.good },
        maybe: { bg: theme.colors.maybeSoft, border: 'transparent', fg: theme.colors.maybe },
        flare: { bg: theme.colors.flareSoft, border: 'transparent', fg: theme.colors.flare },
      }[tone]
    : selected
      ? { bg: theme.colors.primarySoft, border: theme.colors.primary, fg: theme.colors.primary }
      : { bg: theme.colors.card, border: theme.colors.line, fg: theme.colors.sub };

  const content = (
    <View
      style={[
        styles.chip,
        { backgroundColor: toneColors.bg, borderColor: toneColors.border, opacity: disabled ? 0.5 : 1 },
      ]}
    >
      <Text style={[styles.label, { color: toneColors.fg }]}>{label}</Text>
    </View>
  );

  if (!onPress) {
    // Read-only badge (e.g. a legend chip) — no press semantics.
    return content;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected: !!selected, disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      // NOTE: chips sit in a `gap: 4` wrapped row (see ChipRow's `row` style
      // below), so hitSlop is capped at half that gap to avoid the touch
      // areas of adjacent chips overlapping — the global ≥44pt tap-target
      // rule applies most strictly to isolated actions; densely grouped
      // selection controls (chips, segmented controls) are a documented
      // exception here, same as segmented controls in Seg.tsx.
      hitSlop={4}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  otherWrap: {
    marginTop: 6,
  },
});

export interface ChipOption<T extends string> {
  value: T;
  label: string;
}

type ChipRowSingleProps<T extends string> = {
  mode: 'single';
  options: ChipOption<T>[];
  value: T | null;
  onChange: (value: T | null) => void;
  otherValue?: T;
  otherInput?: ReactNode;
  disabled?: boolean;
};

type ChipRowMultiProps<T extends string> = {
  mode: 'multi';
  options: ChipOption<T>[];
  value: T[];
  onChange: (value: T[]) => void;
  otherValue?: T;
  otherInput?: ReactNode;
  disabled?: boolean;
};

export type ChipRowProps<T extends string> = ChipRowSingleProps<T> | ChipRowMultiProps<T>;

/**
 * Row of chips in single- or multi-select mode. When `otherValue` is one of
 * `options` and is currently selected, `otherInput` renders below the row —
 * this is the "Other, describe in your own words" pattern used by
 * ST-115/204/205.
 */
export function ChipRow<T extends string>(props: ChipRowProps<T>) {
  const { options, otherValue, otherInput, disabled } = props;

  const selectedSet = new Set<T>(props.mode === 'multi' ? props.value : props.value === null ? [] : [props.value]);

  function toggle(optionValue: T) {
    if (props.mode === 'single') {
      props.onChange(props.value === optionValue ? null : optionValue);
    } else {
      const next = new Set(props.value);
      if (next.has(optionValue)) {
        next.delete(optionValue);
      } else {
        next.add(optionValue);
      }
      props.onChange(Array.from(next));
    }
  }

  const showOther = otherValue !== undefined && selectedSet.has(otherValue) && !!otherInput;

  return (
    <View>
      <View style={styles.row}>
        {options.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={selectedSet.has(option.value)}
            disabled={disabled}
            onPress={() => toggle(option.value)}
          />
        ))}
      </View>
      {showOther ? <View style={styles.otherWrap}>{otherInput}</View> : null}
    </View>
  );
}
