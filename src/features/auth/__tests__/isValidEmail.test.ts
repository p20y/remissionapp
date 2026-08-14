import { isValidEmail } from '../isValidEmail';

describe('isValidEmail', () => {
  it('accepts a typical address', () => {
    expect(isValidEmail('you@example.com')).toBe(true);
  });

  it('trims surrounding whitespace', () => {
    expect(isValidEmail('  you@example.com  ')).toBe(true);
  });

  it('rejects empty and incomplete values', () => {
    expect(isValidEmail('')).toBe(false);
    expect(isValidEmail('you@')).toBe(false);
    expect(isValidEmail('you@example')).toBe(false);
    expect(isValidEmail('not-an-email')).toBe(false);
  });
});
