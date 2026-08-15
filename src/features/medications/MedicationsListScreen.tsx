import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card, Pill } from '../../components';
import type { MedicationRecord } from '../../data/repos/medicationRepo';
import { useTheme } from '../../theme';
import { MedicationCard } from './MedicationCard';

export interface MedicationsListScreenProps {
  medications: MedicationRecord[];
  loading: boolean;
  onAddMedication: () => void;
  onEditMedication: (id: string) => void;
}

/**
 * Medications list (BACKLOG ST-201 AC #1/#6). Pure/props-driven so it's
 * testable without a navigator — the data fetch + refetch-on-focus lives in
 * the app-level MedicationsScreen wrapper, same split as Home/HomeScreen.
 */
export default function MedicationsListScreen({
  medications,
  loading,
  onAddMedication,
  onEditMedication,
}: MedicationsListScreenProps) {
  const theme = useTheme();

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <Text style={[theme.type.h1, { color: theme.colors.ink }]}>Medications</Text>
          {/* No fake adherence numbers before ST-203 computes the real one (AC #6). */}
          <Pill label="—" variant="info" />
        </View>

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
            <MedicationCard key={medication.id} medication={medication} onPress={() => onEditMedication(medication.id)} />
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
