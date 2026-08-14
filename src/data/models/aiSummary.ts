import { z } from 'zod';

import { dateStringSchema, timestampSchema, timestampsSchema } from './primitives';

export const aiSummaryWriteSchema = z.object({
  rangeStart: dateStringSchema,
  rangeEnd: dateStringSchema,
  sections: z.array(z.string()),
  previewText: z.string(),
  sharedAt: timestampSchema.optional(),
  disclaimerShown: z.literal(true),
});

export const aiSummarySchema = aiSummaryWriteSchema.extend(timestampsSchema.shape);

export type AiSummaryWrite = z.infer<typeof aiSummaryWriteSchema>;
export type AiSummary = z.infer<typeof aiSummarySchema>;
