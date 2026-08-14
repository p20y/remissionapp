import { z } from 'zod';

import { timestampsSchema } from './primitives';

export const genderSchema = z.enum(['female', 'male', 'nonbinary', 'undisclosed']);
export const diagnosisSchema = z.enum(['crohns', 'uc', 'ibdu']);
export const treatmentTypeSchema = z.enum(['pills', 'injectable', 'infusion', 'liquid']);

export const profileWriteSchema = z.object({
  name: z.string().max(40).optional(),
  age: z.int(),
  gender: genderSchema.optional(),
  diagnosis: diagnosisSchema.nullable().optional(),
  yearDiagnosed: z.int().optional(),
  treatmentType: treatmentTypeSchema.optional(),
  isTeen: z.boolean(),
  cycleTrackingEnabled: z.boolean(),
  foodTriggers: z.array(z.string()),
  gastroenterologist: z.string().optional(),
  onboardingComplete: z.boolean(),
});

export const profileSchema = profileWriteSchema.extend(timestampsSchema.shape);

export type Gender = z.infer<typeof genderSchema>;
export type Diagnosis = z.infer<typeof diagnosisSchema>;
export type TreatmentType = z.infer<typeof treatmentTypeSchema>;
export type ProfileWrite = z.infer<typeof profileWriteSchema>;
export type Profile = z.infer<typeof profileSchema>;
