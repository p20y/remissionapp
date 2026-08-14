import { z } from 'zod';

export class DataValidationError extends Error {
  readonly path: string;
  readonly issues: z.core.$ZodIssue[];

  constructor(path: string, error: z.ZodError) {
    super(`Invalid document at ${path}: ${error.message}`);
    this.name = 'DataValidationError';
    this.path = path;
    this.issues = error.issues;
  }
}
