import { z } from 'zod';

import { DataValidationError } from '../DataValidationError';
import { parseDocument } from '../parseDocument';

const schema = z.object({ pain: z.int().min(0).max(10) });

describe('parseDocument', () => {
  it('returns parsed data for a valid document', () => {
    expect(parseDocument(schema, 'users/a/checkIns/1', { pain: 4 })).toEqual({ pain: 4 });
  });

  it('throws DataValidationError with the document path', () => {
    expect.assertions(3);
    try {
      parseDocument(schema, 'users/a/checkIns/1', { pain: 99 });
    } catch (error) {
      expect(error).toBeInstanceOf(DataValidationError);
      const validation = error as DataValidationError;
      expect(validation.path).toBe('users/a/checkIns/1');
      expect(validation.message).toContain('users/a/checkIns/1');
    }
  });
});
