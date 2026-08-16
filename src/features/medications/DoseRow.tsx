import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import type { DoseRecord } from '../../data/repos/medicationRepo';
import { useTheme } from '../../theme';
import { formatTimeOfDay, timeOfDayLabel } from './timeFormat';

function doseTimeOf(dose: DoseRecord): string {
  const at = new Date(dose.scheduledFor.seconds * 1000);
  return `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
}

export interface DoseRowProps {
  dose: DoseRecord;
  onMarkTaken: () => void;
  onUndoTaken: () => void;
  /** Only meaningful once `dose.postDoseLogId` is set — offered as a second long-press option so "at most one log, editing reopens it" (ST-205 AC #4) has a real entry point. */
  onEditPostDoseLog?: () => void;
}

/** One of today's scheduled doses — a "✓ I took it" button, or the "Morning ✓" taken state with long-press-to-undo (BACKLOG ST-203 AC #1/#3). */
export function DoseRow({ dose, onMarkTaken, onUndoTaken, onEditPostDoseLog }: DoseRowProps) {
  const theme = useTheme();
  const time = doseTimeOf(dose);
  const label = timeOfDayLabel(time);
  const taken = dose.takenAt !== undefined;
  const hasPostDoseLog = dose.postDoseLogId !== undefined;

  function handleLongPress() {
    const buttons: Parameters<typeof Alert.alert>[2] = [{ text: 'Cancel', style: 'cancel' }];
    if (hasPostDoseLog && onEditPostDoseLog) {
      buttons.push({ text: 'Edit log', onPress: onEditPostDoseLog });
    }
    buttons.push({ text: 'Undo', style: 'destructive', onPress: onUndoTaken });
    Alert.alert(`${label} dose`, 'This clears today’s "taken" mark for this dose.', buttons);
  }

  if (taken) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}, taken. Long-press to undo.`}
        onLongPress={handleLongPress}
        style={styles.row}
      >
        <Text style={[theme.type.sub, { color: theme.colors.good, fontWeight: '700' }]}>{label} ✓</Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.row}>
      <Text style={[theme.type.sub, { color: theme.colors.ink }]}>
        {label} · {formatTimeOfDay(time)}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`I took ${label.toLowerCase()}'s dose`}
        onPress={onMarkTaken}
        style={[styles.takenButton, { backgroundColor: theme.colors.good }]}
        hitSlop={4}
      >
        <Text style={styles.takenButtonLabel}>✓ I took it</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 36,
  },
  takenButton: {
    minHeight: 30,
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderRadius: 14,
  },
  takenButtonLabel: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 11.5,
  },
});
