import { z } from 'zod';

import { dateStringSchema, timestampSchema, timestampsSchema } from './primitives';

export const mealTypeSchema = z.enum(['breakfast', 'lunch', 'dinner', 'snack', 'drink']);
export const portionSchema = z.enum(['small', 'medium', 'large']);

export const mealLogWriteSchema = z.object({
  date: dateStringSchema,
  mealType: mealTypeSchema,
  freeText: z.string(),
  matchedTriggers: z.array(z.string()),
  portion: portionSchema,
  time: timestampSchema,
  withWater: z.boolean(),
  notes: z.string().optional(),
});

export const mealLogSchema = mealLogWriteSchema.extend(timestampsSchema.shape);

export type MealType = z.infer<typeof mealTypeSchema>;
export type Portion = z.infer<typeof portionSchema>;
export type MealLogWrite = z.infer<typeof mealLogWriteSchema>;
export type MealLog = z.infer<typeof mealLogSchema>;
