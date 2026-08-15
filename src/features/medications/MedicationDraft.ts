import type { Medication, MedicationType, MedicationWrite, ScheduleFrequency } from '../../data/models/medication';

export interface MedicationDraft {
  name: string;
  type: MedicationType;
  dose: string;
  frequency: ScheduleFrequency;
  everyNDays: number;
  times: string[];
  reminderEnabled: boolean;
  /** Only meaningful when `type === 'injectable'` (AC #3). */
  nextSite?: string;
}

export function createDefaultDraft(): MedicationDraft {
  return {
    name: '',
    type: 'pill',
    dose: '',
    frequency: 'daily',
    everyNDays: 2,
    times: [],
    reminderEnabled: false,
    nextSite: undefined,
  };
}

export function medicationToDraft(record: Medication): MedicationDraft {
  return {
    name: record.name,
    type: record.type,
    dose: record.dose,
    frequency: record.schedule.frequency,
    everyNDays: record.schedule.everyNDays ?? 2,
    times: record.schedule.times,
    reminderEnabled: record.reminderEnabled,
    nextSite: record.nextSite,
  };
}

export function draftToMedicationWrite(draft: MedicationDraft): MedicationWrite {
  return {
    name: draft.name.trim(),
    type: draft.type,
    dose: draft.dose.trim(),
    schedule: {
      frequency: draft.frequency,
      times: draft.times,
      everyNDays: draft.frequency === 'every_n_days' ? draft.everyNDays : undefined,
    },
    reminderEnabled: draft.reminderEnabled,
    nextSite: draft.type === 'injectable' ? draft.nextSite : undefined,
  };
}

export interface MedicationDraftErrors {
  name?: string;
  times?: string;
}

/**
 * BACKLOG ST-201 AC #4: name is always required; a time is required only
 * when frequency is daily/weekly — the AC doesn't require one for
 * every_n_days, so this follows that literally rather than tightening it.
 */
export function validateMedicationDraft(draft: MedicationDraft): MedicationDraftErrors {
  const errors: MedicationDraftErrors = {};
  if (!draft.name.trim()) {
    errors.name = 'Name is required.';
  }
  if ((draft.frequency === 'daily' || draft.frequency === 'weekly') && draft.times.length === 0) {
    errors.times = 'Add at least one time.';
  }
  return errors;
}
