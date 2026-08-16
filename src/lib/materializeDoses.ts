import type { MedicationSchedule } from '../data/models/medication';
import { diffInDays } from './dates';

export interface MaterializeDosesMedication {
  schedule: MedicationSchedule;
  /**
   * `YYYY-MM-DD` the medication was added. The schedule model (ST-201) has
   * no separate start-date field, so this doubles as day zero for
   * every_n_days/weekly cadences — the only anchor available without
   * changing that already-shipped schema.
   */
  createdDate: string;
}

export interface DoseSlot {
  time: string;
}

/**
 * Whether `date` is one of the calendar days this schedule is active on
 * (BACKLOG ST-203 AC #2). `daily` is every day from `createdDate` onward;
 * `weekly` and `every_n_days` are active every 7 (or `everyNDays`) days
 * counted from `createdDate`, so a medication added mid-window only
 * contributes from the day it actually existed.
 */
export function isScheduledOnDate(med: MaterializeDosesMedication, date: string): boolean {
  if (date < med.createdDate) return false;
  if (med.schedule.frequency === 'daily') return true;

  const interval = med.schedule.frequency === 'weekly' ? 7 : Math.max(1, med.schedule.everyNDays ?? 1);
  return diffInDays(med.createdDate, date) % interval === 0;
}

/**
 * The dose slots — one per `schedule.times` entry — that should exist for
 * this medication on this date. Pure and Firestore-free by design: the
 * repo layer (`medicationRepo.materializeDosesForDate`) calls this to
 * decide which dose docs are missing and need creating.
 */
export function materializeDoses(med: MaterializeDosesMedication, date: string): DoseSlot[] {
  if (!isScheduledOnDate(med, date)) return [];
  return med.schedule.times.map((time) => ({ time }));
}
