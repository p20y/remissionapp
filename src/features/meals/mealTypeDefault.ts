import type { MealType } from '../../data/models/mealLog';

/** A sensible starting meal type by time of day — the user can always change it (BACKLOG ST-211 AC #1). */
export function defaultMealTypeFor(hour: number): MealType {
  if (hour >= 5 && hour < 11) return 'breakfast';
  if (hour >= 11 && hour < 15) return 'lunch';
  if (hour >= 15 && hour < 21) return 'dinner';
  return 'snack';
}
