import type { DayStatus } from '../data/models/checkIn';

/** Maps the 3-value `dayStatus` to the theme's 3 severity tone keys — shared by Home's banner (ST-121) and Calendar's dots/legend/detail Pill (ST-131). */
export const DAY_STATUS_TONE: Record<DayStatus, 'good' | 'maybe' | 'flare'> = {
  good: 'good',
  maybeFlare: 'maybe',
  flare: 'flare',
};
