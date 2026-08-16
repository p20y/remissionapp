import { z } from 'zod';

import { score010Schema, timeOfDaySchema, timestampSchema, timestampsSchema } from './primitives';

export const medicationTypeSchema = z.enum([
  'pill',
  'liquid',
  'biologic',
  'infusion',
  'injectable',
]);

export const scheduleFrequencySchema = z.enum(['daily', 'every_n_days', 'weekly']);

export const medicationScheduleSchema = z.object({
  frequency: scheduleFrequencySchema,
  times: z.array(timeOfDaySchema),
  everyNDays: z.int().positive().optional(),
});

export const medicationWriteSchema = z.object({
  name: z.string().min(1),
  type: medicationTypeSchema,
  dose: z.string(),
  schedule: medicationScheduleSchema,
  reminderEnabled: z.boolean(),
  nextSite: z.string().optional(),
});

export const medicationSchema = medicationWriteSchema.extend(timestampsSchema.shape);

export const doseWriteSchema = z.object({
  scheduledFor: timestampSchema,
  takenAt: timestampSchema.optional(),
  skipped: z.boolean().optional(),
  /** Set once a post-dose log has been created for this dose (ST-204/205). */
  postDoseLogId: z.string().optional(),
  /** Set when the user explicitly skips the post-dose prompt — the gate that keeps a skipped dose from ever being re-prompted (ST-204 AC #1). */
  postDoseLogSkipped: z.boolean().optional(),
});

export const doseSchema = doseWriteSchema.extend(timestampsSchema.shape);

export const onsetSchema = z.enum(['right_away', 'hours_1_2', 'later']);
export const overallSchema = z.enum(['worse', 'same', 'better']);

export const injectablePostDoseSchema = z.object({
  location: z.string(),
  painAtSite: score010Schema,
  reactions: z.array(z.string()),
  otherText: z.string().optional(),
  durationText: z.string().optional(),
  photoPath: z.string().optional(),
});

export const oralPostDoseSchema = z.object({
  boxes: z.array(z.string()),
  otherText: z.string().optional(),
  onset: onsetSchema,
  overall: overallSchema,
});

export const postDoseLogWriteSchema = z.object({
  injectable: injectablePostDoseSchema.optional(),
  oral: oralPostDoseSchema.optional(),
});

export const postDoseLogSchema = postDoseLogWriteSchema.extend(timestampsSchema.shape);

export type MedicationType = z.infer<typeof medicationTypeSchema>;
export type ScheduleFrequency = z.infer<typeof scheduleFrequencySchema>;
export type MedicationSchedule = z.infer<typeof medicationScheduleSchema>;
export type MedicationWrite = z.infer<typeof medicationWriteSchema>;
export type Medication = z.infer<typeof medicationSchema>;
export type DoseWrite = z.infer<typeof doseWriteSchema>;
export type Dose = z.infer<typeof doseSchema>;
export type PostDoseLogWrite = z.infer<typeof postDoseLogWriteSchema>;
export type PostDoseLog = z.infer<typeof postDoseLogSchema>;
export type Onset = z.infer<typeof onsetSchema>;
export type Overall = z.infer<typeof overallSchema>;
