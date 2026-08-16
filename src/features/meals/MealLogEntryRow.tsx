import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '../../components';
import type { MealLogRecord } from '../../data/repos/mealLogRepo';
import { useTheme } from '../../theme';
import { formatClockTime } from './MealTimeField';

const MEAL_TYPE_LABELS: Record<MealLogRecord['mealType'], string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
  drink: 'Drink',
};

const PORTION_LABELS: Record<MealLogRecord['portion'], string> = {
  small: 'Small',
  medium: 'Medium',
  large: 'Large',
};

export interface MealLogEntryRowProps {
  entry: MealLogRecord;
  onDelete: () => void;
}

/** name · type · time · portion, with long-press-to-delete (BACKLOG ST-211 AC #3). */
export function MealLogEntryRow({ entry, onDelete }: MealLogEntryRowProps) {
  const theme = useTheme();
  const time = formatClockTime(new Date(entry.time.seconds * 1000));
  const summary = `${MEAL_TYPE_LABELS[entry.mealType]} · ${time} · ${PORTION_LABELS[entry.portion]}`;

  function handleLongPress() {
    Alert.alert('Delete this entry?', `${entry.freeText || MEAL_TYPE_LABELS[entry.mealType]} — ${summary}`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onDelete },
    ]);
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${entry.freeText || MEAL_TYPE_LABELS[entry.mealType]}, ${summary}. Long-press to delete.`}
      onLongPress={handleLongPress}
    >
      <Card style={styles.card}>
        <View style={styles.row}>
          <Text style={[styles.name, { color: theme.colors.ink }]} numberOfLines={1}>
            {entry.freeText || MEAL_TYPE_LABELS[entry.mealType]}
          </Text>
          <Text style={[theme.type.sub, { color: theme.colors.sub }]}>{summary}</Text>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    flexShrink: 1,
    fontSize: 12.5,
    fontWeight: '700',
  },
});
