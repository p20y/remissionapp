import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useEffect, useMemo, useState } from 'react';

import MedicationsListScreen from '../features/medications/MedicationsListScreen';
import { medicationRepo, type DoseRecord, type MedicationRecord } from '../data/repos/medicationRepo';
import { computeAdherence, formatAdherenceCopy } from '../lib/adherence';
import { addDays, toDateString, todayDateString } from '../lib/dates';
import { dismissPresentedMedicationNotifications } from '../lib/notifications';
import type { MoreStackParamList } from './types';

type Props = NativeStackScreenProps<MoreStackParamList, 'Medications'>;

const ADHERENCE_WINDOW_DAYS = 30;

/** Which post-dose form a medication's type routes to — injectable gets ST-204's, pill/liquid get ST-205's oral one; biologic/infusion have neither defined yet. */
function postDoseFormFor(type: MedicationRecord['type']): 'PostDoseLogInjectable' | 'PostDoseLogOral' | null {
  if (type === 'injectable') return 'PostDoseLogInjectable';
  if (type === 'pill' || type === 'liquid') return 'PostDoseLogOral';
  return null;
}

function createdDateOf(med: MedicationRecord): string {
  return toDateString(new Date(med.createdAt.seconds * 1000));
}

/**
 * Wires MedicationsListScreen to navigation and data. Refetches on every
 * focus (not just mount) — native-stack keeps this screen mounted while
 * MedicationForm is pushed on top, so a mount-only fetch would show a stale
 * list after adding/editing/deleting a medication. Marking/undoing a dose,
 * though, only ever patches local state (BACKLOG ST-203 AC #1 — "without
 * full-screen reload"); it never triggers a refetch.
 */
export default function MedicationsScreen({ navigation }: Props) {
  const [medications, setMedications] = useState<MedicationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [dosesByMedId, setDosesByMedId] = useState<Record<string, DoseRecord[]>>({});
  const [takenCountByMedId, setTakenCountByMedId] = useState<Record<string, number>>({});
  const [postDosePrompt, setPostDosePrompt] = useState<{
    medicationId: string;
    doseId: string;
    route: 'PostDoseLogInjectable' | 'PostDoseLogOral';
  } | null>(null);

  const refetch = useCallback(() => {
    setLoading(true);
    const today = todayDateString();
    const windowStart = toDateString(addDays(new Date(), -(ADHERENCE_WINDOW_DAYS - 1)));

    medicationRepo
      .list()
      .then(async (meds) => {
        setMedications(meds);

        const [todayEntries, takenEntries] = await Promise.all([
          Promise.all(meds.map(async (med) => [med.id, await medicationRepo.materializeDosesForDate(med, today)] as const)),
          Promise.all(
            meds.map(async (med) => {
              const doses = await medicationRepo.listDosesInRange(med.id, windowStart, today);
              return [med.id, doses.filter((d) => d.takenAt !== undefined).length] as const;
            })
          ),
        ]);

        setDosesByMedId(Object.fromEntries(todayEntries));
        setTakenCountByMedId(Object.fromEntries(takenEntries));
      })
      .catch((error) => console.warn('[medications] failed to load list:', error))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', refetch);
    return unsubscribe;
  }, [navigation, refetch]);

  const adherenceCopy = useMemo(() => {
    const input = medications.map((med) => ({ id: med.id, schedule: med.schedule, createdDate: createdDateOf(med) }));
    return formatAdherenceCopy(computeAdherence(input, takenCountByMedId, ADHERENCE_WINDOW_DAYS));
  }, [medications, takenCountByMedId]);

  function patchDose(medicationId: string, doseId: string, takenAt: DoseRecord['takenAt']) {
    setDosesByMedId((prev) => ({
      ...prev,
      [medicationId]: (prev[medicationId] ?? []).map((dose) => (dose.id === doseId ? { ...dose, takenAt } : dose)),
    }));
  }

  function handleMarkDoseTaken(medicationId: string, doseId: string) {
    const now = new Date();
    const medication = medications.find((med) => med.id === medicationId);
    const dose = (dosesByMedId[medicationId] ?? []).find((d) => d.id === doseId);

    medicationRepo
      .markDoseTaken(medicationId, doseId, now)
      .then(() => {
        patchDose(medicationId, doseId, { seconds: Math.floor(now.getTime() / 1000), nanoseconds: 0 });
        setTakenCountByMedId((prev) => ({ ...prev, [medicationId]: (prev[medicationId] ?? 0) + 1 }));

        // Injectable or oral/liquid + never prompted before (ST-204 AC #1,
        // ST-205 AC #1) — a skip or a saved log both set one of these on
        // the dose doc, permanently.
        const route = medication ? postDoseFormFor(medication.type) : null;
        if (route && dose && !dose.postDoseLogId && !dose.postDoseLogSkipped) {
          setPostDosePrompt({ medicationId, doseId, route });
        }
      })
      .catch((error) => console.warn('[medications] failed to mark dose taken:', error));

    // Best-effort (AC #5) — never blocks the UI update above on notification plumbing.
    dismissPresentedMedicationNotifications(medicationId).catch((error) =>
      console.warn('[medications] failed to dismiss notification:', error)
    );
  }

  function handleUndoDoseTaken(medicationId: string, doseId: string) {
    medicationRepo
      .undoDoseTaken(medicationId, doseId)
      .then(() => {
        patchDose(medicationId, doseId, undefined);
        setTakenCountByMedId((prev) => ({ ...prev, [medicationId]: Math.max(0, (prev[medicationId] ?? 0) - 1) }));
      })
      .catch((error) => console.warn('[medications] failed to undo dose:', error));
  }

  function handleOpenPostDosePrompt() {
    if (!postDosePrompt) return;
    const { medicationId, doseId, route } = postDosePrompt;
    setPostDosePrompt(null);
    navigation.navigate(route, { medicationId, doseId });
  }

  function handleSkipPostDosePrompt() {
    if (!postDosePrompt) return;
    const { medicationId, doseId } = postDosePrompt;
    setPostDosePrompt(null);
    medicationRepo
      .updateDose(medicationId, doseId, { postDoseLogSkipped: true })
      .catch((error) => console.warn('[medications] failed to record post-dose skip:', error));
  }

  function handleEditPostDoseLog(medicationId: string, doseId: string) {
    const medication = medications.find((med) => med.id === medicationId);
    const route = medication ? postDoseFormFor(medication.type) : null;
    if (!route) return;
    navigation.navigate(route, { medicationId, doseId });
  }

  return (
    <MedicationsListScreen
      medications={medications}
      loading={loading}
      dosesByMedId={dosesByMedId}
      adherenceCopy={adherenceCopy}
      postDosePrompt={postDosePrompt}
      onAddMedication={() => navigation.navigate('MedicationForm', {})}
      onEditMedication={(medicationId) => navigation.navigate('MedicationForm', { medicationId })}
      onMarkDoseTaken={handleMarkDoseTaken}
      onUndoDoseTaken={handleUndoDoseTaken}
      onOpenPostDosePrompt={handleOpenPostDosePrompt}
      onSkipPostDosePrompt={handleSkipPostDosePrompt}
      onEditPostDoseLog={handleEditPostDoseLog}
    />
  );
}
