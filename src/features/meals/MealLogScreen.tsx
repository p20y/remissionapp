import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { mealLogRepo, type MealLogRecord } from '../../data/repos/mealLogRepo';
import { addDays, toDateString, todayDateString } from '../../lib/dates';
import { useTheme } from '../../theme';
import { createDefaultDraft, draftToMealLogCreate, isDraftValid, type MealLogDraft } from './MealLogDraft';
import { MealLogForm } from './MealLogForm';
import { MealLogList } from './MealLogList';

const INITIAL_WINDOW_DAYS = 7;
const PAGE_SIZE_DAYS = 7;

export interface MealLogScreenProps {
  onBack: () => void;
}

/**
 * Screen 11 — one screen hosting both the log-a-meal form and the entry
 * list below it (BACKLOG ST-211). Self-contained: calls mealLogRepo
 * directly (same pattern as MedicationForm) rather than splitting data
 * fetching into a separate app-level wrapper, since form and list share
 * one screen's worth of state (a save/delete has to update the list
 * in place without touching the form, and vice versa).
 */
export default function MealLogScreen({ onBack }: MealLogScreenProps) {
  const theme = useTheme();

  const [draft, setDraft] = useState<MealLogDraft>(() => createDefaultDraft());
  const [touched, setTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [freeTextError, setFreeTextError] = useState<string | null>(null);

  const [entries, setEntries] = useState<MealLogRecord[]>([]);
  const [windowDays, setWindowDays] = useState(INITIAL_WINDOW_DAYS);
  const [loading, setLoading] = useState(true);
  const [loadingEarlier, setLoadingEarlier] = useState(false);

  const fetchRange = useCallback((days: number, isEarlier = false) => {
    const today = todayDateString();
    const start = toDateString(addDays(new Date(), -(days - 1)));
    (isEarlier ? setLoadingEarlier : setLoading)(true);
    mealLogRepo
      .listByDateRange(start, today)
      .then(setEntries)
      .catch((error) => console.warn('[meals] failed to load list:', error))
      .finally(() => (isEarlier ? setLoadingEarlier : setLoading)(false));
  }, []);

  useEffect(() => {
    fetchRange(INITIAL_WINDOW_DAYS);
  }, [fetchRange]);

  function handleChangeDraft(patch: Partial<MealLogDraft>) {
    setTouched(true);
    setDraft((prev) => ({ ...prev, ...patch }));
    setFreeTextError(null);
  }

  function resetDraft() {
    setDraft(createDefaultDraft());
    setTouched(false);
    setSaveError(null);
    setFreeTextError(null);
  }

  function handleCancel() {
    if (!touched) {
      resetDraft();
      return;
    }
    Alert.alert('Discard this meal?', "You've entered some details — discard them?", [
      { text: 'Keep editing', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: resetDraft },
    ]);
  }

  function handleSave() {
    if (!isDraftValid(draft)) {
      setFreeTextError('Tell us what you ate.');
      return;
    }
    setSaveError(null);
    setSaving(true);
    const write = draftToMealLogCreate(draft, todayDateString());
    mealLogRepo
      .create(write)
      .then((id) => {
        const nowSeconds = Math.floor(Date.now() / 1000);
        const created: MealLogRecord = {
          id,
          date: write.date,
          mealType: write.mealType,
          freeText: write.freeText,
          matchedTriggers: write.matchedTriggers,
          portion: write.portion,
          time: { seconds: Math.floor(draft.time.getTime() / 1000), nanoseconds: 0 },
          withWater: write.withWater,
          notes: write.notes,
          createdAt: { seconds: nowSeconds, nanoseconds: 0 },
          updatedAt: { seconds: nowSeconds, nanoseconds: 0 },
        };
        // Reactive without a refetch (AC #4) — the newly-saved entry always
        // falls inside the loaded window since it's dated today.
        setEntries((prev) => [...prev, created]);
        resetDraft();
      })
      .catch(() => setSaveError('Could not save. Try again.'))
      .finally(() => setSaving(false));
  }

  function handleDelete(id: string) {
    const previous = entries;
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
    mealLogRepo.delete(id).catch((error) => {
      console.warn('[meals] failed to delete, restoring:', error);
      setEntries(previous);
    });
  }

  function handleShowEarlier() {
    const nextWindow = windowDays + PAGE_SIZE_DAYS;
    setWindowDays(nextWindow);
    fetchRange(nextWindow, true);
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]} edges={['top', 'bottom']}>
      <View style={styles.headerRow}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={onBack} hitSlop={8}>
          <Text style={[theme.type.sub, { color: theme.colors.sub }]}>‹ Back</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <MealLogForm
          draft={draft}
          onChangeDraft={handleChangeDraft}
          onSave={handleSave}
          onCancel={handleCancel}
          saving={saving}
          saveError={saveError}
          freeTextError={freeTextError}
        />

        {loading ? (
          <View accessibilityLabel="Loading meals" style={styles.loading} />
        ) : (
          <MealLogList
            entries={entries}
            onDelete={handleDelete}
            onShowEarlier={handleShowEarlier}
            loadingEarlier={loadingEarlier}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  headerRow: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  content: {
    flexGrow: 1,
    padding: 16,
    gap: 16,
  },
  loading: {
    minHeight: 80,
  },
});
