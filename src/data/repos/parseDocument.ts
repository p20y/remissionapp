import { z } from 'zod';

import { DataValidationError } from './DataValidationError';

export function parseDocument<S extends z.ZodType>(
  schema: S,
  path: string,
  data: unknown
): z.infer<S> {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new DataValidationError(path, result.error);
  }
  return result.data;
}
