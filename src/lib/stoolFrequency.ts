import type { StoolFrequency } from '../data/models/checkIn';

/** Visit count → plain-word frequency band (BACKLOG ST-114 AC #1). */
export function deriveStoolFrequency(count: number): StoolFrequency {
  if (count >= 9) return 'severe';
  if (count >= 6) return 'frequent';
  if (count >= 4) return 'increased';
  return 'normal';
}
