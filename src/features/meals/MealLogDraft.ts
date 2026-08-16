import type { MealType, Portion } from '../../data/models/mealLog';
import type { MealLogCreate } from '../../data/repos/mealLogRepo';
import { defaultMealTypeFor } from './mealTypeDefault';

export interface MealLogDraft {
  mealType: MealType;
  freeText: string;
  portion: Portion;
  time: Date;
  withWater: boolean;
  notes: string;
}

export function createDefaultDraft(now: Date = new Date()): MealLogDraft {
  return {
    mealType: defaultMealTypeFor(now.getHours()),
    freeText: '',
    portion: 'medium',
    time: now,
    withWater: false,
    notes: '',
  };
}

/** `matchedTriggers` is always empty here — ST-212 is what actually computes it, recomputed fresh at save time, not carried from stale UI state. */
export function draftToMealLogCreate(draft: MealLogDraft, date: string): MealLogCreate {
  return {
    date,
    mealType: draft.mealType,
    freeText: draft.freeText.trim(),
    matchedTriggers: [],
    portion: draft.portion,
    time: draft.time,
    withWater: draft.withWater,
    notes: draft.notes.trim() || undefined,
  };
}

/** "What did you eat?" is the only required field (BACKLOG ST-211 AC #1). */
export function isDraftValid(draft: MealLogDraft): boolean {
  return draft.freeText.trim().length > 0;
}
