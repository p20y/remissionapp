import { toDateString, todayDateString } from '../dates';

describe('toDateString', () => {
  it('formats as YYYY-MM-DD', () => {
    expect(toDateString(new Date(2026, 0, 5))).toBe('2026-01-05'); // Jan 5 — exercises month/day zero-padding
    expect(toDateString(new Date(2026, 10, 23))).toBe('2026-11-23');
  });
});

describe('todayDateString', () => {
  it('matches the YYYY-MM-DD shape', () => {
    expect(todayDateString()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
