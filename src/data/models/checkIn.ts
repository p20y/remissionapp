import { z } from 'zod';

import { dateStringSchema, score010Schema, timestampsSchema } from './primitives';

export const bristolTypeSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
  z.literal(6),
  z.literal(7),
]);

export const stoolFrequencySchema = z.enum(['normal', 'increased', 'frequent', 'severe']);
export const urgencySchema = z.enum(['none', 'mild', 'moderate', 'severe']);
export const appetiteSchema = z.enum(['low', 'ok', 'good']);
export const dayStatusSchema = z.enum(['good', 'maybeFlare', 'flare']);
export const moodSchema = z.enum(['great', 'okay', 'meh', 'low', 'rough']);
export const weightUnitSchema = z.enum(['lbs', 'kg']);
export const ratingSchema = z.enum(['poor', 'fair', 'good', 'great']);

export const bodyMapSchema = z.object({
  zones: z.array(z.string()),
  /** Free text from the "Somewhere else" chip (ST-112) — pain outside the five tap zones. */
  otherText: z.string().optional(),
  drawnRegion: z.string().optional(),
});

export const stoolSchema = z.object({
  /** False once "Didn't go" is picked (ST-114) — disables the rest of the step. */
  wentToday: z.boolean(),
  frequencyCount: z.int().min(0).max(20),
  /** Derived from `frequencyCount` via src/lib/stoolFrequency.ts. */
  frequency: stoolFrequencySchema,
  /** Null when "Didn't look" or "Didn't go" is picked. */
  bristolType: bristolTypeSchema.nullable(),
  /** True once the user has picked one of the 7 numbered Bristol types. */
  observed: z.boolean(),
  bloodOrMucus: z.boolean(),
  urgency: urgencySchema,
  happening: z.array(z.string()),
});

export const symptomsSchema = z.object({
  fever: z.boolean(),
  nausea: z.boolean(),
  medsTaken: z.boolean(),
  appetite: appetiteSchema,
  chips: z.array(z.string()),
  otherText: z.string().optional(),
});

export const teenSchema = z.object({
  attendedSchool: z.boolean(),
  missedClasses: z.int().min(0).max(6),
  homeworkImpact: z.string(),
  schoolStress: score010Schema,
  family: ratingSchema,
  friends: ratingSchema,
  extracurriculars: z.string().optional(),
  sleepHours: z.number(),
});

export const checkInWriteSchema = z.object({
  date: dateStringSchema,
  isFlare: z.boolean(),
  pain: score010Schema,
  fatigue: score010Schema,
  bodyMap: bodyMapSchema,
  descriptors: z.array(z.string()),
  stool: stoolSchema,
  symptoms: symptomsSchema,
  teen: teenSchema.optional(),
  waterGlasses: z.int().min(0).max(15),
  weight: z.number().optional(),
  /** Display unit the user last used; `weight` itself is always stored as pounds. */
  weightUnit: weightUnitSchema.optional(),
  foodNote: z.string().optional(),
  notes: z.string().optional(),
  mood: moodSchema.optional(),
  dayStatus: dayStatusSchema,
});

export const checkInSchema = checkInWriteSchema.extend(timestampsSchema.shape);

export type BristolType = z.infer<typeof bristolTypeSchema>;
export type StoolFrequency = z.infer<typeof stoolFrequencySchema>;
export type Urgency = z.infer<typeof urgencySchema>;
export type Appetite = z.infer<typeof appetiteSchema>;
export type DayStatus = z.infer<typeof dayStatusSchema>;
export type Mood = z.infer<typeof moodSchema>;
export type WeightUnit = z.infer<typeof weightUnitSchema>;
export type BodyMap = z.infer<typeof bodyMapSchema>;
export type Stool = z.infer<typeof stoolSchema>;
export type Symptoms = z.infer<typeof symptomsSchema>;
export type Teen = z.infer<typeof teenSchema>;
export type CheckInWrite = z.infer<typeof checkInWriteSchema>;
export type CheckIn = z.infer<typeof checkInSchema>;
