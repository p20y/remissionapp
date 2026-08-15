import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useEffect, useState } from 'react';

import MedicationsListScreen from '../features/medications/MedicationsListScreen';
import { medicationRepo, type MedicationRecord } from '../data/repos/medicationRepo';
import type { MoreStackParamList } from './types';

type Props = NativeStackScreenProps<MoreStackParamList, 'Medications'>;

/**
 * Wires MedicationsListScreen to navigation and data. Refetches on every
 * focus (not just mount) — native-stack keeps this screen mounted while
 * MedicationForm is pushed on top, so a mount-only fetch would show a stale
 * list after adding/editing/deleting a medication.
 */
export default function MedicationsScreen({ navigation }: Props) {
  const [medications, setMedications] = useState<MedicationRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(() => {
    setLoading(true);
    medicationRepo
      .list()
      .then(setMedications)
      .catch((error) => console.warn('[medications] failed to load list:', error))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', refetch);
    return unsubscribe;
  }, [navigation, refetch]);

  return (
    <MedicationsListScreen
      medications={medications}
      loading={loading}
      onAddMedication={() => navigation.navigate('MedicationForm', {})}
      onEditMedication={(medicationId) => navigation.navigate('MedicationForm', { medicationId })}
    />
  );
}
