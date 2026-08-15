import type { ChipTone } from '../../../components';
import type { BristolType, Stool } from '../../../data/models/checkIn';

export const BRISTOL_TYPE_LABELS: Record<BristolType, string> = {
  1: 'Hard lumps',
  2: 'Lumpy',
  3: 'Cracked',
  4: 'Smooth',
  5: 'Soft blobs',
  6: 'Mushy',
  7: 'Liquid',
};

export const BRISTOL_TYPE_IDS: readonly BristolType[] = [1, 2, 3, 4, 5, 6, 7];

/**
 * BACKLOG ST-114 AC #3 specifies 4 -> good, 1-2 & 5-6 -> maybe, 7 -> flare,
 * but leaves type 3 unmentioned. Clinically 3-4 are both "normal" on the
 * Bristol scale (1-2 constipated, 5-7 loose), so 3 is grouped with 4 as
 * `good` rather than folded into the constipation band.
 */
export function bristolSeverityTone(type: BristolType): ChipTone {
  if (type === 3 || type === 4) return 'good';
  if (type === 7) return 'flare';
  return 'maybe';
}

export type BristolCardKey = BristolType | 'didntLook' | 'didntGo';

/** Which of the 9 single-select cards is currently active, derived from the draft. */
export function currentBristolCard(stool: Stool): BristolCardKey | null {
  if (!stool.wentToday) return 'didntGo';
  if (stool.bristolType !== null) return stool.bristolType;
  if (!stool.observed) return 'didntLook';
  return null;
}

/** Patch produced by picking one of the 9 cards — "Didn't go" also resets the rest of the step. */
export function stoolPatchForCard(stool: Stool, card: BristolCardKey): Stool {
  if (card === 'didntGo') {
    return {
      ...stool,
      wentToday: false,
      bristolType: null,
      observed: false,
      frequencyCount: 0,
      frequency: 'normal',
      bloodOrMucus: false,
      urgency: 'none',
      happening: [],
    };
  }
  if (card === 'didntLook') {
    return { ...stool, wentToday: true, bristolType: null, observed: false };
  }
  return { ...stool, wentToday: true, bristolType: card, observed: true };
}
