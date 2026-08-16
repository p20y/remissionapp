import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { type SegOption, Card, Seg, Stepper } from '../../components';
import { useTheme } from '../../theme';

const MERIDIEM_OPTIONS: SegOption<'am' | 'pm'>[] = [
  { value: 'am', label: 'AM' },
  { value: 'pm', label: 'PM' },
];

/** "9:20 am" — for the tappable time field (BACKLOG ST-211 AC #1). */
export function formatClockTime(date: Date): string {
  const hour24 = date.getHours();
  const minute = date.getMinutes();
  const meridiem = hour24 >= 12 ? 'pm' : 'am';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${meridiem}`;
}

function to24Hour(hour12: number, meridiem: 'am' | 'pm'): number {
  const base = hour12 % 12;
  return meridiem === 'pm' ? base + 12 : base;
}

export interface MealTimeFieldProps {
  value: Date;
  onChange: (date: Date) => void;
}

/** Tappable time display that opens an inline Hour/Minute/AM-PM picker — no native time-picker dependency, same pattern as medications' ScheduleBuilder. */
export function MealTimeField({ value, onChange }: MealTimeFieldProps) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const [hour12, setHour12] = useState(() => {
    const h = value.getHours() % 12;
    return h === 0 ? 12 : h;
  });
  const [minute, setMinute] = useState(() => value.getMinutes());
  const [meridiem, setMeridiem] = useState<'am' | 'pm'>(() => (value.getHours() >= 12 ? 'pm' : 'am'));

  function openPicker() {
    setHour12(() => {
      const h = value.getHours() % 12;
      return h === 0 ? 12 : h;
    });
    setMinute(value.getMinutes());
    setMeridiem(value.getHours() >= 12 ? 'pm' : 'am');
    setOpen(true);
  }

  function confirm() {
    const next = new Date(value);
    next.setHours(to24Hour(hour12, meridiem), minute, 0, 0);
    onChange(next);
    setOpen(false);
  }

  if (open) {
    return (
      <Card style={styles.picker}>
        <View style={styles.pickerRow}>
          <Stepper label="Hour" value={hour12} onChange={setHour12} min={1} max={12} />
          <Stepper label="Minute" value={minute} onChange={setMinute} min={0} max={55} step={5} />
          <View style={styles.meridiem}>
            <Seg options={MERIDIEM_OPTIONS} value={meridiem} onChange={setMeridiem} accessibilityLabel="AM or PM" />
          </View>
        </View>
        <View style={styles.pickerActions}>
          <Pressable accessibilityRole="button" accessibilityLabel="Cancel time change" onPress={() => setOpen(false)} hitSlop={8}>
            <Text style={[theme.type.sub, { color: theme.colors.sub }]}>Cancel</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Confirm time" onPress={confirm} hitSlop={8}>
            <Text style={[theme.type.sub, { color: theme.colors.primary, fontWeight: '700' }]}>Done</Text>
          </Pressable>
        </View>
      </Card>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Time, ${formatClockTime(value)}. Tap to change.`}
      onPress={openPicker}
      style={[styles.field, { borderColor: theme.colors.line }]}
    >
      <Text style={[theme.type.body, { color: theme.colors.ink }]}>{formatClockTime(value)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: {
    minHeight: 44,
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 11,
    paddingHorizontal: 11,
  },
  picker: {
    gap: 10,
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  meridiem: {
    width: 90,
  },
  pickerActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 16,
  },
});
