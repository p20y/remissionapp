import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '../../components';
import type { DoseRecord, MedicationRecord } from '../../data/repos/medicationRepo';
import { useTheme } from '../../theme';
import { MedicationCard } from './MedicationCard';
import { PostDoseLogPrompt } from './PostDoseLogPrompt';

export interface MedicationsListScreenProps {
  medications: MedicationRecord[];
  loading: boolean;
  /** Today's materialized dose slots, keyed by medication id (BACKLOG ST-203). */
  dosesByMedId: Record<string, DoseRecord[]>;
  /** "Taken 27 of your last 30 doses." or "—" — always a display-ready string, never a raw number (AC #4/#6). */
  adherenceCopy: string;
  /** Set right after marking an injectable dose taken; cleared on Open/Skip (BACKLOG ST-204 AC #1). */
  postDosePrompt: { medicationId: string; doseId: string } | null;
  onAddMedication: () => void;
  onEditMedication: (id: string) => void;
  onMarkDoseTaken: (medicationId: string, doseId: string) => void;
  onUndoDoseTaken: (medicationId: string, doseId: string) => void;
  onOpenPostDosePrompt: () => void;
  onSkipPostDosePrompt: () => void;
  onEditPostDoseLog: (medicationId: string, doseId: string) => void;
}

/**
 * Medications list (BACKLOG ST-201 AC #1/#6, ST-203 AC #1/#4). Pure/props-
 * driven so it's testable without a navigator — the data fetch + refetch-
 * on-focus lives in the app-level MedicationsScreen wrapper, same split as
 * Home/HomeScreen.
 */
export default function MedicationsListScreen({
  medications,
  loading,
  dosesByMedId,
  adherenceCopy,
  postDosePrompt,
  onAddMedication,
  onEditMedication,
  onMarkDoseTaken,
  onUndoDoseTaken,
  onOpenPostDosePrompt,
  onSkipPostDosePrompt,
  onEditPostDoseLog,
}: MedicationsListScreenProps) {
  const theme = useTheme();

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View>
          <Text style={[theme.type.h1, { color: theme.colors.ink }]}>Medications</Text>
          {/* "—" until there's anything scheduled yet — never a fake number (AC #6). */}
          <Text style={[theme.type.sub, { color: theme.colors.sub }]}>{adherenceCopy}</Text>
        </View>

        {postDosePrompt ? <PostDoseLogPrompt onOpen={onOpenPostDosePrompt} onSkip={onSkipPostDosePrompt} /> : null}

        {loading ? (
          <View accessibilityLabel="Loading medications" style={styles.loading} />
        ) : medications.length === 0 ? (
          <Card>
            <Text style={[theme.type.sub, { color: theme.colors.sub, textAlign: 'center' }]}>
              No medications yet. Add one to start tracking doses and reminders.
            </Text>
          </Card>
        ) : (
          medications.map((medication) => (
            <MedicationCard
              key={medication.id}
              medication={medication}
              doses={dosesByMedId[medication.id] ?? []}
              onPress={() => onEditMedication(medication.id)}
              onMarkDoseTaken={(doseId) => onMarkDoseTaken(medication.id, doseId)}
              onUndoDoseTaken={(doseId) => onUndoDoseTaken(medication.id, doseId)}
              onEditPostDoseLog={(doseId) => onEditPostDoseLog(medication.id, doseId)}
            />
          ))
        )}

        <View style={styles.grow} />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add medication"
          onPress={onAddMedication}
          style={[styles.addButton, { borderColor: theme.colors.primary }]}
        >
          <Text style={[styles.addButtonLabel, { color: theme.colors.primary }]}>＋ Add medication</Text>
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
    gap: 12,
  },
  loading: {
    minHeight: 80,
  },
  grow: {
    minHeight: 12,
  },
  addButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 18,
    borderWidth: 1.5,
  },
  addButtonLabel: {
    fontWeight: '700',
    fontSize: 14.5,
  },
});
