import type { Mood } from '../data/models/checkIn';

/** Single source of truth for mood display copy — used by the wrap-up MoodRow and Home's mood stat tile. */
export const MOOD_LABELS: Record<Mood, string> = {
  great: 'Great',
  okay: 'Okay',
  meh: 'Meh',
  low: 'Low',
  rough: 'Rough',
};
