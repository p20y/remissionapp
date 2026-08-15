import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme';

export type SwitchRowVariant = 'good' | 'warn' | 'danger';

export interface SwitchRowProps {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  /** On-color when checked. `good` (default) for neutral/positive toggles
   * ("Attended school today"), `warn` for mild-symptom toggles ("Nausea?"),
   * `danger` for urgent ones ("Blood or mucus present?"). */
  variant?: SwitchRowVariant;
  /** Set false on the last row in a group — matches `.swrow:last-child{border-bottom:none}`. */
  showDivider?: boolean;
  disabled?: boolean;
}

/** Matches `.switch{width:33px;height:20px}` + `.swrow{padding:7px 1px; border-bottom:1px solid var(--a-line)}`. */
export function SwitchRow({
  label,
  value,
  onChange,
  variant = 'good',
  showDivider = true,
  disabled = false,
}: SwitchRowProps) {
  const theme = useTheme();

  const onColor = { good: theme.colors.good, warn: theme.colors.maybe, danger: theme.colors.flare }[variant];

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      onPress={() => onChange(!value)}
      style={[
        styles.row,
        showDivider && { borderBottomWidth: 1, borderBottomColor: theme.colors.line },
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.label, { color: theme.colors.ink }]}>{label}</Text>
      <View style={[styles.track, { backgroundColor: value ? onColor : theme.colors.line }]}>
        <View style={[styles.thumb, { left: value ? 15 : 2 }]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 9, // visual 7px + a little extra for a friendlier tap height
    paddingHorizontal: 1,
    minHeight: 44,
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    flexShrink: 1,
    paddingRight: 8,
  },
  track: {
    width: 33,
    height: 20,
    borderRadius: 99,
    position: 'relative',
  },
  thumb: {
    position: 'absolute',
    top: 2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
});
