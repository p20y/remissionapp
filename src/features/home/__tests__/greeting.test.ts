import { buildGreeting, formatHomeDate } from '../greeting';

describe('buildGreeting', () => {
  it('uses "Good morning, {name}" before noon', () => {
    expect(buildGreeting('Anisha', 8)).toBe('Good morning, Anisha');
    expect(buildGreeting('Anisha', 11)).toBe('Good morning, Anisha');
  });

  it('uses "Hey {name}" at noon and after', () => {
    expect(buildGreeting('Anisha', 12)).toBe('Hey Anisha');
    expect(buildGreeting('Anisha', 21)).toBe('Hey Anisha');
  });

  it('falls back to "there" when no name is set', () => {
    expect(buildGreeting(undefined, 9)).toBe('Good morning, there');
    expect(buildGreeting('   ', 14)).toBe('Hey there');
  });
});

describe('formatHomeDate', () => {
  it('formats as "Weekday, Mon D"', () => {
    expect(formatHomeDate(new Date('2026-08-04T09:00:00'))).toBe('Tuesday, Aug 4');
    expect(formatHomeDate(new Date('2026-01-01T09:00:00'))).toBe('Thursday, Jan 1');
  });
});
