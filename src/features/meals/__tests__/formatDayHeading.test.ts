import { formatDayHeading } from '../formatDayHeading';

describe('formatDayHeading', () => {
  it('formats as "Weekday, Mon D"', () => {
    expect(formatDayHeading('2026-07-27')).toBe('Monday, Jul 27');
    expect(formatDayHeading('2026-01-01')).toBe('Thursday, Jan 1');
  });
});
