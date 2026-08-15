import { formatTimeOfDay, nextScheduledTime, toTimeOfDay } from '../timeFormat';

describe('toTimeOfDay', () => {
  it('pads hour and minute to two digits', () => {
    expect(toTimeOfDay(8, 0)).toBe('08:00');
    expect(toTimeOfDay(20, 5)).toBe('20:05');
  });
});

describe('formatTimeOfDay', () => {
  it('formats morning times', () => {
    expect(formatTimeOfDay('08:00')).toBe('8:00 am');
    expect(formatTimeOfDay('00:00')).toBe('12:00 am');
  });

  it('formats afternoon/evening times', () => {
    expect(formatTimeOfDay('20:05')).toBe('8:05 pm');
    expect(formatTimeOfDay('12:00')).toBe('12:00 pm');
  });
});

describe('nextScheduledTime', () => {
  it('returns null for an empty schedule', () => {
    expect(nextScheduledTime([], new Date('2026-08-15T09:00:00'))).toBeNull();
  });

  it('returns the next time later today', () => {
    const now = new Date('2026-08-15T09:00:00');
    expect(nextScheduledTime(['08:00', '20:00'], now)).toBe('20:00');
  });

  it('wraps to tomorrow\'s earliest time when all of today\'s times have passed', () => {
    const now = new Date('2026-08-15T21:00:00');
    expect(nextScheduledTime(['08:00', '20:00'], now)).toBe('08:00');
  });

  it('sorts unsorted input before picking', () => {
    const now = new Date('2026-08-15T00:00:00');
    expect(nextScheduledTime(['20:00', '08:00', '14:00'], now)).toBe('08:00');
  });

  it('treats a time exactly at now as still upcoming', () => {
    const now = new Date('2026-08-15T08:00:00');
    expect(nextScheduledTime(['08:00'], now)).toBe('08:00');
  });
});
