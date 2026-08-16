import { Pressable, StyleSheet, Text, View } from 'react-native';

import { type SegOption, Card, Chip, ChipRow, Seg, TextField } from '../../components';
import type { MealType, Portion } from '../../data/models/mealLog';
import { useTheme } from '../../theme';
import type { MealLogDraft } from './MealLogDraft';
import { MealTimeField } from './MealTimeField';

const MEAL_TYPE_OPTIONS: { value: MealType; label: string }[] = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
  { value: 'drink', label: 'Drink' },
];

const PORTION_OPTIONS: SegOption<Portion>[] = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
];

export interface MealLogFormProps {
  draft: MealLogDraft;
  onChangeDraft: (patch: Partial<MealLogDraft>) => void;
  onSave: () => void;
  onCancel: () => void;
  saving: boolean;
  saveError: string | null;
  freeTextError: string | null;
}

/** Screen 11's log-a-meal form (BACKLOG ST-211 AC #1). */
export function MealLogForm({ draft, onChangeDraft, onSave, onCancel, saving, saveError, freeTextError }: MealLogFormProps) {
  const theme = useTheme();

  return (
    <View style={styles.wrap}>
      <Text style={[theme.type.h1, { color: theme.colors.ink }]}>Log a meal</Text>

      <View style={styles.field}>
        <Text style={[theme.type.label, { color: theme.colors.sub }]}>Meal type</Text>
        <ChipRow
          mode="single"
          options={MEAL_TYPE_OPTIONS}
          value={draft.mealType}
          onChange={(mealType) => mealType && onChangeDraft({ mealType })}
        />
      </View>

      <View style={styles.field}>
        <Text style={[theme.type.label, { color: theme.colors.sub }]}>What did you eat?</Text>
        <TextField
          value={draft.freeText}
          onChangeText={(freeText) => onChangeDraft({ freeText })}
          placeholder="Greek yogurt, toast, coffee"
          accessibilityLabel="What did you eat?"
        />
        {freeTextError ? <Text style={[theme.type.sub, { color: theme.colors.flare }]}>{freeTextError}</Text> : null}
      </View>

      <View style={styles.field}>
        <Text style={[theme.type.label, { color: theme.colors.sub }]}>Portion</Text>
        <Seg options={PORTION_OPTIONS} value={draft.portion} onChange={(portion) => onChangeDraft({ portion })} accessibilityLabel="Portion" />
      </View>

      <View style={styles.field}>
        <Text style={[theme.type.label, { color: theme.colors.sub }]}>Time</Text>
        <MealTimeField value={draft.time} onChange={(time) => onChangeDraft({ time })} />
      </View>

      <View style={styles.chipsRow}>
        <Chip label="Water" selected={draft.withWater} onPress={() => onChangeDraft({ withWater: !draft.withWater })} />
      </View>

      <View style={styles.field}>
        <Text style={[theme.type.label, { color: theme.colors.sub }]}>
          Notes <Text style={styles.optionalLabel}>(optional)</Text>
        </Text>
        <TextField
          value={draft.notes}
          onChangeText={(notes) => onChangeDraft({ notes })}
          placeholder="Anything else…"
          accessibilityLabel="Notes"
          multiline
        />
      </View>

      {saveError ? (
        <Card tone="flare">
          <Text style={[theme.type.sub, { color: theme.colors.flare, textAlign: 'center' }]}>{saveError}</Text>
        </Card>
      ) : null}

      <View style={styles.buttonRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cancel"
          onPress={onCancel}
          style={[styles.button, styles.ghostButton, { borderColor: theme.colors.line }]}
        >
          <Text style={[styles.ghostButtonLabel, { color: theme.colors.sub }]}>Cancel</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Save meal"
          accessibilityState={{ disabled: saving }}
          disabled={saving}
          onPress={onSave}
          style={[styles.button, { backgroundColor: theme.colors.good, opacity: saving ? 0.7 : 1 }]}
        >
          <Text style={styles.buttonLabel}>{saving ? 'Saving…' : 'Save'}</Text>
        </Pressable>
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
  optionalLabel: {
    textTransform: 'none',
    fontWeight: '500',
  },
  chipsRow: {
    flexDirection: 'row',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 18,
  },
  buttonLabel: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  ghostButton: {
    borderWidth: 1.5,
    backgroundColor: 'transparent',
  },
  ghostButtonLabel: {
    fontWeight: '700',
    fontSize: 15,
  },
});
