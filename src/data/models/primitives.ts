import { z } from 'zod';

/** Calendar dates are stored as `YYYY-MM-DD` strings (ARCHITECTURE §4). */
export const dateStringSchema = z.iso.date();

export type DateString = z.infer<typeof dateStringSchema>;

/**
 * Duck-type for a Firestore Timestamp so `src/data/models` never imports
 * `firebase/firestore` (that import is allowed only inside `src/data/repos/`).
 */
export const timestampSchema = z.custom<{ seconds: number; nanoseconds: number }>(
  (val) =>
    typeof val === 'object' &&
    val !== null &&
    typeof (val as { seconds?: unknown }).seconds === 'number' &&
    typeof (val as { nanoseconds?: unknown }).nanoseconds === 'number',
  { error: 'Expected a Firestore Timestamp' }
);

export type TimestampLike = z.infer<typeof timestampSchema>;

export const timestampsSchema = z.object({
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});

/** 24h clock times stored as `'HH:mm'`. */
export const timeOfDaySchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export const score010Schema = z.int().min(0).max(10);
