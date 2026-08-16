import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '../../components';
import type { MealLogRecord } from '../../data/repos/mealLogRepo';
import { useTheme } from '../../theme';
import { formatDayHeading } from './formatDayHeading';
import { groupMealLogsByDay } from './groupMealLogsByDay';
import { MealLogEntryRow } from './MealLogEntryRow';

export interface MealLogListProps {
  entries: MealLogRecord[];
  onDelete: (id: string) => void;
  onShowEarlier: () => void;
  loadingEarlier: boolean;
}

/** Day-grouped, most-recent-first meal log list with "Show earlier" pagination (BACKLOG ST-211 AC #3/#5). */
export function MealLogList({ entries, onDelete, onShowEarlier, loadingEarlier }: MealLogListProps) {
  const theme = useTheme();
  const groups = groupMealLogsByDay(entries);

  if (groups.length === 0) {
    return (
      <Card>
        <Text style={[theme.type.sub, { color: theme.colors.sub, textAlign: 'center' }]}>
          Nothing logged in this range yet.
        </Text>
      </Card>
    );
  }

  return (
    <View style={styles.wrap}>
      {groups.map((group) => (
        <View key={group.date} style={styles.dayGroup}>
          <Text style={[theme.type.label, { color: theme.colors.sub }]}>{formatDayHeading(group.date)}</Text>
          {group.entries.map((entry) => (
            <MealLogEntryRow key={entry.id} entry={entry} onDelete={() => onDelete(entry.id)} />
          ))}
        </View>
      ))}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Show earlier"
        accessibilityState={{ disabled: loadingEarlier }}
        disabled={loadingEarlier}
        onPress={onShowEarlier}
        hitSlop={8}
        style={styles.showEarlier}
      >
        <Text style={[theme.type.sub, { color: theme.colors.primary, fontWeight: '700' }]}>
          {loadingEarlier ? 'Loading…' : 'Show earlier'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
  },
  dayGroup: {
    gap: 6,
  },
  showEarlier: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
});
