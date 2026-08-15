import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { type SegOption, Card, Seg, Stepper } from '../../components';
import type { ScheduleFrequency } from '../../data/models/medication';
import { useTheme } from '../../theme';
import { formatTimeOfDay, toTimeOfDay } from './timeFormat';

const FREQUENCY_OPTIONS: SegOption<ScheduleFrequency>[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'every_n_days', label: 'Every N days' },
  { value: 'weekly', label: 'Weekly' },
];

const MERIDIEM_OPTIONS: SegOption<'am' | 'pm'>[] = [
  { value: 'am', label: 'AM' },
  { value: 'pm', label: 'PM' },
];

function to24Hour(hour12: number, meridiem: 'am' | 'pm'): number {
  const base = hour12 % 12;
  return meridiem === 'pm' ? base + 12 : base;
}

export interface ScheduleBuilderProps {
  frequency: ScheduleFrequency;
  everyNDays: number;
  times: string[];
  onChangeFrequency: (frequency: ScheduleFrequency) => void;
  onChangeEveryNDays: (days: number) => void;
  onChangeTimes: (times: string[]) => void;
  timesError?: string;
}

/** Frequency + one-or-more times of day, stored 24h as `'HH:mm'` (BACKLOG ST-201 AC #2). No native time-picker dependency — a plain Hour/Minute/AM-PM picker keeps this self-contained. */
export function ScheduleBuilder({
  frequency,
  everyNDays,
  times,
  onChangeFrequency,
  onChangeEveryNDays,
  onChangeTimes,
  timesError,
}: ScheduleBuilderProps) {
  const theme = useTheme();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [hour12, setHour12] = useState(8);
  const [minute, setMinute] = useState(0);
  const [meridiem, setMeridiem] = useState<'am' | 'pm'>('am');

  function removeTime(time: string) {
    onChangeTimes(times.filter((t) => t !== time));
  }

  function confirmAddTime() {
    const hhmm = toTimeOfDay(to24Hour(hour12, meridiem), minute);
    if (!times.includes(hhmm)) {
      onChangeTimes([...times, hhmm].sort());
    }
    setPickerOpen(false);
    setHour12(8);
    setMinute(0);
    setMeridiem('am');
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.field}>
        <Text style={[theme.type.label, { color: theme.colors.sub }]}>Frequency</Text>
        <Seg options={FREQUENCY_OPTIONS} value={frequency} onChange={onChangeFrequency} accessibilityLabel="Frequency" />
      </View>

      {frequency === 'every_n_days' ? (
        <View style={styles.field}>
          <Text style={[theme.type.label, { color: theme.colors.sub }]}>Every how many days?</Text>
          <Stepper label="Days between doses" value={everyNDays} onChange={onChangeEveryNDays} min={1} max={90} />
        </View>
      ) : null}

      <View style={styles.field}>
        <Text style={[theme.type.label, { color: theme.colors.sub }]}>Times of day</Text>
        {times.map((time) => (
          <View key={time} style={[styles.timeRow, { borderColor: theme.colors.line }]}>
            <Text style={[theme.type.body, { color: theme.colors.ink }]}>{formatTimeOfDay(time)}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Remove ${formatTimeOfDay(time)}`}
              onPress={() => removeTime(time)}
              hitSlop={8}
            >
              <Text style={[theme.type.sub, { color: theme.colors.flare }]}>✕</Text>
            </Pressable>
          </View>
        ))}

        {timesError ? <Text style={[theme.type.sub, { color: theme.colors.flare }]}>{timesError}</Text> : null}

        {pickerOpen ? (
          <Card style={styles.picker}>
            <View style={styles.pickerRow}>
              <Stepper
                label="Hour"
                value={hour12}
                onChange={setHour12}
                min={1}
                max={12}
              />
              <Stepper label="Minute" value={minute} onChange={setMinute} min={0} max={55} step={5} />
              <View style={styles.meridiem}>
                <Seg options={MERIDIEM_OPTIONS} value={meridiem} onChange={setMeridiem} accessibilityLabel="AM or PM" />
              </View>
            </View>
            <View style={styles.pickerActions}>
              <Pressable accessibilityRole="button" accessibilityLabel="Cancel adding time" onPress={() => setPickerOpen(false)} hitSlop={8}>
                <Text style={[theme.type.sub, { color: theme.colors.sub }]}>Cancel</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Confirm time" onPress={confirmAddTime} hitSlop={8}>
                <Text style={[theme.type.sub, { color: theme.colors.primary, fontWeight: '700' }]}>Add</Text>
              </Pressable>
            </View>
          </Card>
        ) : (
          <Pressable accessibilityRole="button" accessibilityLabel="Add time" onPress={() => setPickerOpen(true)} hitSlop={8}>
            <Text style={[theme.type.sub, { color: theme.colors.primary, fontWeight: '700' }]}>+ Add time</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
  },
  field: {
    gap: 6,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    paddingVertical: 8,
    minHeight: 44,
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
