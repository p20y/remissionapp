import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme';

export interface SegOption<T extends string> {
  value: T;
  label: string;
}

export interface SegProps<T extends string> {
  options: SegOption<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}

/**
 * Segmented control. Matches `.seg{gap:3px} .seg b{border-radius:8px; font-size:11px; font-weight:600}` and `.seg b.on`.
 *
 * NOTE: items are 32pt tall with only a 3px gap between adjacent segments —
 * intentionally under the ≥44pt tap-target rule that applies to isolated
 * actions. Adding hitSlop here would make neighboring segments' touch areas
 * overlap. This matches standard platform conventions for grouped/adjacent
 * segmented controls (e.g. iOS's own segmented control ships well under
 * 44pt), where the low cost of a mis-tap (self-correctable, all options
 * visible) outweighs the isolated-target guideline.
 */
export function Seg<T extends string>({ options, value, onChange, disabled, accessibilityLabel }: SegProps<T>) {
  const theme = useTheme();

  return (
    <View style={styles.row} accessibilityLabel={accessibilityLabel}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityLabel={option.label}
            accessibilityState={{ selected, disabled: !!disabled }}
            disabled={disabled}
            onPress={() => {
              if (!disabled) onChange(option.value);
            }}
            style={[
              styles.item,
              {
                backgroundColor: selected ? theme.colors.primary : theme.colors.card,
                borderColor: selected ? theme.colors.primary : theme.colors.line,
                opacity: disabled ? 0.5 : 1,
              },
            ]}
          >
            <Text style={[styles.label, { color: selected ? '#fff' : theme.colors.sub }]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 3,
  },
  item: {
    flex: 1,
    minHeight: 32,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
});
