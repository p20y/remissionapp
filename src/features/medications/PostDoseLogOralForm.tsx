import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card, type SegOption, Pill, Seg, TextField } from '../../components';
import { medicationRepo } from '../../data/repos/medicationRepo';
import type { Onset, Overall } from '../../data/models/medication';
import { useTheme } from '../../theme';
import { OTHER_BOX_VALUE, POST_DOSE_BOX_OPTIONS } from './postDoseBoxes';

const ONSET_OPTIONS: SegOption<Onset>[] = [
  { value: 'right_away', label: 'Right away' },
  { value: 'hours_1_2', label: '1–2 hours' },
  { value: 'later', label: 'Later' },
];

const OVERALL_OPTIONS: SegOption<Overall>[] = [
  { value: 'worse', label: 'Worse' },
  { value: 'same', label: 'Same' },
  { value: 'better', label: 'Better' },
];

export interface PostDoseLogOralFormProps {
  medicationId: string;
  doseId: string;
  onDone: () => void;
}

/**
 * Screen 14 — the oral/liquid post-dose form (BACKLOG ST-205 AC #2/#3).
 * A dose has at most one post-dose log (AC #4): if this dose's
 * `postDoseLogId` is already set, the existing log is loaded and Save
 * updates it in place rather than creating a second one — the same
 * "edit reopens it" support was added to PostDoseLogInjectableForm
 * alongside this, since a dose row's "Edit log" long-press can reach
 * either form depending on medication type.
 */
export default function PostDoseLogOralForm({ medicationId, doseId, onDone }: PostDoseLogOralFormProps) {
  const theme = useTheme();

  const [loading, setLoading] = useState(true);
  const [medicationName, setMedicationName] = useState('');
  const [existingLogId, setExistingLogId] = useState<string | null>(null);
  const [boxes, setBoxes] = useState<string[]>([]);
  const [otherText, setOtherText] = useState('');
  const [onset, setOnset] = useState<Onset>('right_away');
  const [overall, setOverall] = useState<Overall>('same');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([medicationRepo.get(medicationId), medicationRepo.getDose(medicationId, doseId)])
      .then(async ([med, dose]) => {
        if (cancelled) return;
        if (med) setMedicationName(med.name);
        if (dose?.postDoseLogId) {
          const existing = await medicationRepo.getPostDoseLog(medicationId, dose.postDoseLogId);
          if (cancelled || !existing?.oral) return;
          setExistingLogId(dose.postDoseLogId);
          setBoxes(existing.oral.boxes);
          setOtherText(existing.oral.otherText ?? '');
          setOnset(existing.oral.onset);
          setOverall(existing.oral.overall);
        }
      })
      .catch((error) => console.warn('[post-dose] failed to load:', error))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [medicationId, doseId]);

  function toggleBox(value: string) {
    setBoxes((prev) => {
      const next = prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value];
      if (value === OTHER_BOX_VALUE && !next.includes(OTHER_BOX_VALUE)) setOtherText('');
      return next;
    });
  }

  async function handleSave() {
    setSaveError(null);
    setSaving(true);
    const payload = { oral: { boxes, otherText: otherText.trim() || undefined, onset, overall } };
    try {
      if (existingLogId) {
        await medicationRepo.updatePostDoseLog(medicationId, existingLogId, payload);
      } else {
        const logId = medicationRepo.newPostDoseLogId(medicationId);
        await medicationRepo.createPostDoseLogWithId(medicationId, logId, payload);
        await medicationRepo.updateDose(medicationId, doseId, { postDoseLogId: logId });
      }
      onDone();
    } catch (error) {
      console.warn('[post-dose] failed to save:', error);
      setSaveError('Could not save. Try again.');
    } finally {
      setSaving(false);
    }
  }

  function handleSkip() {
    medicationRepo
      .updateDose(medicationId, doseId, { postDoseLogSkipped: true })
      .catch((error) => console.warn('[post-dose] failed to record skip:', error));
    onDone();
  }

  if (loading) {
    return (
      <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]} edges={['top', 'bottom']}>
        <View accessibilityLabel="Loading" style={styles.loading} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <Text style={[theme.type.h1, { color: theme.colors.ink }]}>After your dose</Text>
          <Pill label={medicationName} variant="info" />
        </View>
        <Text style={[theme.type.sub, { color: theme.colors.sub }]}>Optional — takes 20 seconds</Text>

        <View style={styles.field}>
          <Text style={[theme.type.label, { color: theme.colors.sub }]}>Any of these?</Text>
          <View style={styles.boxGrid}>
            {POST_DOSE_BOX_OPTIONS.map((option) => {
              const selected = boxes.includes(option.value);
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="button"
                  accessibilityLabel={`${option.label}, ${selected ? 'selected' : 'not selected'}`}
                  accessibilityState={{ selected }}
                  onPress={() => toggleBox(option.value)}
                  style={[
                    styles.box,
                    {
                      borderColor: selected ? theme.colors.maybe : theme.colors.line,
                      backgroundColor: selected ? theme.colors.maybeSoft : theme.colors.card,
                    },
                  ]}
                >
                  <Text style={[styles.boxLabel, { color: selected ? theme.colors.maybe : theme.colors.sub }]}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Other, ${boxes.includes(OTHER_BOX_VALUE) ? 'selected' : 'not selected'}`}
              accessibilityState={{ selected: boxes.includes(OTHER_BOX_VALUE) }}
              onPress={() => toggleBox(OTHER_BOX_VALUE)}
              style={[
                styles.box,
                styles.boxFullWidth,
                {
                  borderColor: boxes.includes(OTHER_BOX_VALUE) ? theme.colors.maybe : theme.colors.line,
                  backgroundColor: boxes.includes(OTHER_BOX_VALUE) ? theme.colors.maybeSoft : theme.colors.card,
                },
              ]}
            >
              <Text
                style={[
                  styles.boxLabel,
                  { color: boxes.includes(OTHER_BOX_VALUE) ? theme.colors.maybe : theme.colors.sub },
                ]}
              >
                Other
              </Text>
            </Pressable>
          </View>
          {boxes.includes(OTHER_BOX_VALUE) ? (
            <TextField
              value={otherText}
              onChangeText={setOtherText}
              placeholder="Describe it in your own words…"
              accessibilityLabel="Other symptom details"
            />
          ) : null}
        </View>

        <View style={styles.field}>
          <Text style={[theme.type.label, { color: theme.colors.sub }]}>When did you notice it?</Text>
          <Seg options={ONSET_OPTIONS} value={onset} onChange={setOnset} accessibilityLabel="Onset" />
        </View>

        <View style={styles.field}>
          <Text style={[theme.type.label, { color: theme.colors.sub }]}>Feeling overall</Text>
          <Seg options={OVERALL_OPTIONS} value={overall} onChange={setOverall} accessibilityLabel="Feeling overall" />
        </View>

        {saveError ? (
          <Card tone="flare">
            <Text style={[theme.type.sub, { color: theme.colors.flare, textAlign: 'center' }]}>{saveError}</Text>
          </Card>
        ) : null}

        <View style={styles.grow} />

        <View style={styles.buttonRow}>
          {existingLogId ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel"
              onPress={onDone}
              style={[styles.button, styles.ghostButton, { borderColor: theme.colors.line }]}
            >
              <Text style={[styles.ghostButtonLabel, { color: theme.colors.sub }]}>Cancel</Text>
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Skip"
              onPress={handleSkip}
              style={[styles.button, styles.ghostButton, { borderColor: theme.colors.line }]}
            >
              <Text style={[styles.ghostButtonLabel, { color: theme.colors.sub }]}>Skip</Text>
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Save post-dose log"
            accessibilityState={{ disabled: saving }}
            disabled={saving}
            onPress={() => void handleSave()}
            style={[styles.button, { backgroundColor: theme.colors.good, opacity: saving ? 0.7 : 1 }]}
          >
            <Text style={styles.buttonLabel}>{saving ? 'Saving…' : saveError ? 'Retry' : 'Save'}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  loading: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: 16,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  field: {
    gap: 6,
  },
  boxGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  box: {
    flexBasis: '31%',
    flexGrow: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 4,
  },
  boxFullWidth: {
    flexBasis: '100%',
  },
  boxLabel: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  grow: {
    minHeight: 12,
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
