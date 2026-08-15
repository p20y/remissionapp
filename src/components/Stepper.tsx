import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme';

export interface StepperProps {
  /** Used to build accessible labels: "Decrease {label}" / "{label}, 5" etc. */
  label?: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
}

/** Matches `.stepper{gap:12px} .stepper button{width:26px; height:26px; border-radius:50%} .stepper b{font-size:18px}`. */
export function Stepper({ label, value, onChange, min = 0, max = 99, step = 1, disabled = false }: StepperProps) {
  const theme = useTheme();

  const canDecrement = !disabled && value - step >= min;
  const canIncrement = !disabled && value + step <= max;

  return (
    <View style={[styles.row, disabled && styles.disabled]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label ? `Decrease ${label}` : 'Decrease'}
        accessibilityState={{ disabled: !canDecrement }}
        disabled={!canDecrement}
        onPress={() => onChange(Math.max(min, value - step))}
        hitSlop={9}
        style={[
          styles.button,
          { backgroundColor: theme.colors.card, borderColor: theme.colors.line, opacity: canDecrement ? 1 : 0.4 },
        ]}
      >
        <Text style={[styles.buttonLabel, { color: theme.colors.primary }]}>−</Text>
      </Pressable>
      <Text
        accessibilityLabel={label}
        accessibilityValue={{ min, max, now: value }}
        style={[styles.value, { color: theme.colors.ink }]}
      >
        {value}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label ? `Increase ${label}` : 'Increase'}
        accessibilityState={{ disabled: !canIncrement }}
        disabled={!canIncrement}
        onPress={() => onChange(Math.min(max, value + step))}
        hitSlop={9}
        style={[
          styles.button,
          { backgroundColor: theme.colors.card, borderColor: theme.colors.line, opacity: canIncrement ? 1 : 0.4 },
        ]}
      >
        <Text style={[styles.buttonLabel, { color: theme.colors.primary }]}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  disabled: {
    opacity: 0.5,
  },
  button: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonLabel: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 16,
  },
  value: {
    fontSize: 18,
    fontWeight: '700',
    minWidth: 18,
    textAlign: 'center',
  },
});
