import { formatDetailDate } from '../formatDetailDate';

describe('formatDetailDate', () => {
  it('formats as "Weekday, Mon D"', () => {
    expect(formatDetailDate('2026-08-04')).toBe('Tue, Aug 4');
    expect(formatDetailDate('2026-01-01')).toBe('Thu, Jan 1');
  });
});
