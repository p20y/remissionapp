import { addDays, toDateString, todayDateString } from './dates';
import { materializeDoses, type MaterializeDosesMedication } from './materializeDoses';

export interface AdherenceMedication extends MaterializeDosesMedication {
  id: string;
}

export interface AdherenceResult {
  taken: number;
  scheduled: number;
  /** Null when nothing was scheduled in the window — callers show "—" rather than a fake ratio (BACKLOG ST-203 AC #4). */
  ratio: number | null;
}

/**
 * Adherence = taken ÷ scheduled over the trailing `windowDays` (inclusive
 * of `today`). `scheduled` is computed purely from each medication's own
 * schedule via `materializeDoses` — a medication added mid-window only
 * contributes scheduled slots from the day it actually existed. `taken` is
 * the caller-supplied count of doses with `takenAt` set in that same
 * window (reading real dose docs is the repo layer's job, not this pure
 * function's).
 */
export function computeAdherence(
  medications: AdherenceMedication[],
  takenCountByMedId: Record<string, number>,
  windowDays: number,
  today: string = todayDateString()
): AdherenceResult {
  const anchor = new Date(`${today}T00:00:00`);
  let scheduled = 0;
  for (const med of medications) {
    for (let i = 0; i < windowDays; i++) {
      scheduled += materializeDoses(med, toDateString(addDays(anchor, -i))).length;
    }
  }

  const taken = medications.reduce((sum, med) => sum + (takenCountByMedId[med.id] ?? 0), 0);

  return { taken, scheduled, ratio: scheduled === 0 ? null : taken / scheduled };
}

/** The v2 header copy — "Taken 27 of your last 30 doses." — or "—" when nothing was scheduled yet (BACKLOG ST-203 AC #4). */
export function formatAdherenceCopy(result: AdherenceResult): string {
  if (result.ratio === null) return '—';
  return `Taken ${result.taken} of your last ${result.scheduled} doses.`;
}
