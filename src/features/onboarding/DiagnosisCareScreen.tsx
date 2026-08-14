import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { OnboardingStackParamList } from '../../app/types';
import { Chip, ChipRow, ScreenHeader, TextField } from '../../components';
import { profileRepo } from '../../data/repos';
import { useTheme } from '../../theme';
import { type DiagnosisChoice, addFoodTrigger, deriveProfileFlags, useOnboarding } from './OnboardingContext';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'DiagnosisCare'>;

const DIAGNOSIS_OPTIONS: { value: DiagnosisChoice; label: string }[] = [
  { value: 'crohns', label: "Crohn's disease" },
  { value: 'uc', label: 'Ulcerative colitis' },
  { value: 'ibdu', label: 'IBD-U' },
  { value: 'not_sure', label: 'Not sure yet' },
];

const TREATMENT_OPTIONS = [
  { value: 'pills', label: 'Pills' },
  { value: 'injectable', label: 'Injectable' },
  { value: 'infusion', label: 'Infusion' },
  { value: 'liquid', label: 'Liquid' },
] as const;

const PRESET_TRIGGERS = [
  'dairy',
  'gluten',
  'spicy food',
  'fried / fatty',
  'caffeine',
  'alcohol',
  'raw veggies',
  'nuts & seeds',
];

function toTitleCase(value: string): string {
  return value.replace(/\b\w/g, (char) => char.toUpperCase());
}

/** Screen 02 / Step 2 of 2 — see design/mockups.html; preset trigger list and "Not sure yet" per BACKLOG.md ST-102. */
export default function DiagnosisCareScreen({ navigation }: Props) {
  const theme = useTheme();
  const { draft, diagnosis, cycleTrackingEnabled, setDiagnosisChoice, setTreatmentType, setFoodTriggers } =
    useOnboarding();
  const [addingTrigger, setAddingTrigger] = useState(false);
  const [triggerInput, setTriggerInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Preset chips plus any custom ones the user has already added, so a
  // custom entry behaves exactly like a preset once it exists (tap to
  // remove it, same as any other chip) — see addFoodTrigger for the
  // normalize+dedupe logic used when a new one is typed in.
  const triggerOptions = useMemo(() => {
    const custom = draft.foodTriggers.filter((trigger) => !PRESET_TRIGGERS.includes(trigger));
    return [...PRESET_TRIGGERS, ...custom].map((value) => ({ value, label: toTitleCase(value) }));
  }, [draft.foodTriggers]);

  function handleAddTrigger() {
    setFoodTriggers(addFoodTrigger(draft.foodTriggers, triggerInput));
    setTriggerInput('');
    setAddingTrigger(false);
  }

  async function handleContinue() {
    if (saving) return;
    setSaveError(null);
    setSaving(true);
    try {
      // Onboarding has no toggle to opt out of the teen step yet — showing
      // the card on screen 01 at all *is* the opt-in (see OnboardingContext).
      const { isTeen } = deriveProfileFlags(draft.age, true);
      await profileRepo.create({
        name: draft.name || undefined,
        age: draft.age,
        gender: draft.gender ?? undefined,
        diagnosis,
        treatmentType: draft.treatmentType ?? undefined,
        isTeen,
        cycleTrackingEnabled,
        foodTriggers: draft.foodTriggers,
        onboardingComplete: true,
      });
      // No navigation call here on purpose: RootNavigator is subscribed to
      // this same profile doc (ST-103) and swaps Onboarding for Main as
      // soon as the write lands — this screen just unmounts.
    } catch {
      setSaveError("Couldn't save your profile. Check your connection and try again.");
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.headerBlock}>
          <ScreenHeader title="Your diagnosis & care" onBack={navigation.goBack} stepLabel="Step 2 of 2" />
          <View style={[styles.progressTrack, { backgroundColor: theme.colors.line }]}>
            <View style={[styles.progressFill, { width: '100%', backgroundColor: theme.colors.primary }]} />
          </View>
        </View>

        <View style={styles.field}>
          <Text style={[theme.type.label, { color: theme.colors.sub }]}>Diagnosis</Text>
          <ChipRow
            mode="single"
            options={DIAGNOSIS_OPTIONS}
            value={draft.diagnosisChoice}
            onChange={setDiagnosisChoice}
          />
        </View>

        <View style={styles.field}>
          <Text style={[theme.type.label, { color: theme.colors.sub }]}>
            Treatment type <Text style={styles.optionalNote}>(optional)</Text>
          </Text>
          <ChipRow
            mode="single"
            options={[...TREATMENT_OPTIONS]}
            value={draft.treatmentType}
            onChange={setTreatmentType}
          />
        </View>

        <View style={styles.field}>
          <Text style={[theme.type.label, { color: theme.colors.sub }]}>
            Food triggers <Text style={styles.optionalNote}>(optional)</Text>
          </Text>
          <View style={styles.chipsRow}>
            {triggerOptions.map((option) => {
              const selected = draft.foodTriggers.includes(option.value);
              return (
                <Chip
                  key={option.value}
                  label={option.label}
                  selected={selected}
                  onPress={() =>
                    setFoodTriggers(
                      selected
                        ? draft.foodTriggers.filter((trigger) => trigger !== option.value)
                        : [...draft.foodTriggers, option.value]
                    )
                  }
                />
              );
            })}
            <Chip
              label="＋ Add your own"
              onPress={() => setAddingTrigger(true)}
              accessibilityLabel="Add your own food trigger"
            />
          </View>
          {addingTrigger ? (
            <View style={styles.addTriggerRow}>
              <View style={styles.addTriggerInput}>
                <TextField
                  value={triggerInput}
                  onChangeText={setTriggerInput}
                  placeholder="e.g. onions"
                  autoCapitalize="none"
                  onSubmitEditing={handleAddTrigger}
                />
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Confirm add trigger"
                onPress={handleAddTrigger}
                style={[styles.addButton, { backgroundColor: theme.colors.primary }]}
              >
                <Text style={styles.addButtonLabel}>Add</Text>
              </Pressable>
            </View>
          ) : null}
          <Text style={[theme.type.sub, { color: theme.colors.sub }]}>
            We'll gently flag these when you log a meal that contains them.
          </Text>
        </View>

        <View style={styles.grow} />

        {saveError ? (
          <Text
            accessibilityLiveRegion="polite"
            style={[theme.type.sub, styles.error, { color: theme.colors.flare }]}
          >
            {saveError}
          </Text>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Continue"
          accessibilityState={{ disabled: saving, busy: saving }}
          disabled={saving}
          onPress={handleContinue}
          style={[styles.button, { backgroundColor: theme.colors.primary, opacity: saving ? 0.7 : 1 }]}
        >
          {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonLabel}>Continue</Text>}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: 16,
    gap: 14,
  },
  headerBlock: {
    gap: 6,
  },
  progressTrack: {
    height: 7,
    borderRadius: 99,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 99,
  },
  field: {
    gap: 6,
  },
  error: {
    textAlign: 'center',
    marginBottom: 4,
  },
  optionalNote: {
    textTransform: 'none',
    fontWeight: '500',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  addTriggerRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  addTriggerInput: {
    flex: 1,
  },
  addButton: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonLabel: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  grow: {
    minHeight: 12,
  },
  button: {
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
});
