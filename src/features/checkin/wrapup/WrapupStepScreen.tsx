import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { type SegOption, Card, Seg, Stepper, TextField } from '../../../components';
import type { WeightUnit } from '../../../data/models/checkIn';
import { fromStoredLbs, toStoredLbs } from '../../../lib/weight';
import { useTheme } from '../../../theme';
import { useCheckIn } from '../CheckInContext';
import { MoodRow } from './MoodRow';

const UNIT_OPTIONS: SegOption<WeightUnit>[] = [
  { value: 'lbs', label: 'lbs' },
  { value: 'kg', label: 'kg' },
];

function initialWeightText(weightLbs: number | undefined, unit: WeightUnit): string {
  if (weightLbs === undefined) return '';
  return String(fromStoredLbs(weightLbs, unit));
}

/** Step wrap-up — Screen 09 + v2 Screen 05 mood row (BACKLOG ST-116). */
export default function WrapupStepScreen() {
  const theme = useTheme();
  const { draft, updateDraft } = useCheckIn();
  const unit = draft.weightUnit ?? 'lbs';
  const [weightText, setWeightText] = useState(() => initialWeightText(draft.weight, unit));

  function handleWeightText(text: string) {
    setWeightText(text);
    const parsed = Number.parseFloat(text);
    if (text.trim() === '' || Number.isNaN(parsed)) {
      updateDraft({ weight: undefined, weightUnit: unit });
      return;
    }
    updateDraft({ weight: toStoredLbs(parsed, unit), weightUnit: unit });
  }

  function handleUnitChange(next: WeightUnit) {
    if (next === unit) return;
    const parsed = Number.parseFloat(weightText);
    if (weightText.trim() === '' || Number.isNaN(parsed)) {
      updateDraft({ weightUnit: next });
      return;
    }
    const lbs = toStoredLbs(parsed, unit);
    setWeightText(String(fromStoredLbs(lbs, next)));
    updateDraft({ weight: lbs, weightUnit: next });
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.field}>
        <Text style={[theme.type.label, { color: theme.colors.sub }]}>Mood</Text>
        <MoodRow value={draft.mood} onChange={(mood) => updateDraft({ mood })} />
      </View>

      <View style={styles.field}>
        <Text style={[theme.type.label, { color: theme.colors.sub }]}>Water today</Text>
        <View style={styles.waterRow}>
          <Stepper
            label="Water glasses"
            value={draft.waterGlasses}
            onChange={(waterGlasses) => updateDraft({ waterGlasses })}
            min={0}
            max={15}
          />
          <Text style={[theme.type.sub, { color: theme.colors.sub }]}>glasses</Text>
        </View>
      </View>

      <Card>
        <Text style={[theme.type.label, { color: theme.colors.sub }]}>Optional</Text>
        <View style={styles.field}>
          <Text style={[styles.optionalLabel, { color: theme.colors.ink }]}>Weight</Text>
          <View style={styles.weightRow}>
            <TextField
              accessibilityLabel="Weight"
              value={weightText}
              onChangeText={handleWeightText}
              keyboardType="decimal-pad"
              placeholder={unit === 'kg' ? 'kg' : 'lbs'}
              style={styles.weightField}
            />
            <View style={styles.unitSeg}>
              <Seg
                options={UNIT_OPTIONS}
                value={unit}
                onChange={handleUnitChange}
                accessibilityLabel="Weight unit"
              />
            </View>
          </View>
        </View>
        <View style={styles.field}>
          <Text style={[styles.optionalLabel, { color: theme.colors.ink }]}>Food eaten recently</Text>
          <TextField
            accessibilityLabel="Food eaten recently"
            value={draft.foodNote ?? ''}
            onChangeText={(foodNote) => updateDraft({ foodNote: foodNote || undefined })}
            placeholder="What did you eat?"
          />
        </View>
        <View style={styles.field}>
          <Text style={[styles.optionalLabel, { color: theme.colors.ink }]}>Notes</Text>
          <TextField
            accessibilityLabel="Notes"
            value={draft.notes ?? ''}
            onChangeText={(notes) => updateDraft({ notes: notes || undefined })}
            placeholder="Anything else…"
            multiline
          />
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
  },
  field: {
    gap: 6,
    marginTop: 6,
  },
  waterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  optionalLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  weightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  weightField: {
    flex: 1,
  },
  unitSeg: {
    width: 110,
  },
});
