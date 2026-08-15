import type { DayStatus, StoolFrequency, Urgency } from '../data/models/checkIn';

export interface DayStatusInput {
  isFlare: boolean;
  pain: number;
  stool: {
    bloodOrMucus: boolean;
    urgency: Urgency;
    frequency: StoolFrequency;
    bristolType: number | null;
  };
}

/**
 * Derived calendar/home status (ARCHITECTURE §6, BACKLOG ST-116 AC #4).
 *
 * `flare` if flagged as a flare, blood+severe urgency, or pain ≥ 7;
 * else `maybeFlare` on the gold-brown heuristics; else `good`.
 */
export function computeDayStatus(input: DayStatusInput): DayStatus {
  const { isFlare, pain, stool } = input;
  if (isFlare || (stool.bloodOrMucus && stool.urgency === 'severe') || pain >= 7) {
    return 'flare';
  }
  if (
    pain >= 4 ||
    (stool.bristolType !== null && stool.bristolType >= 6) ||
    stool.frequency === 'frequent' ||
    stool.frequency === 'severe'
  ) {
    return 'maybeFlare';
  }
  return 'good';
}
