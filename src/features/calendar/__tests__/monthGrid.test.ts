import { buildMonthGrid } from '../monthGrid';

function flatten(weeks: ReturnType<typeof buildMonthGrid>) {
  return weeks.flat();
}

describe('buildMonthGrid', () => {
  it('every week has exactly 7 cells, and the grid is a whole number of weeks', () => {
    const weeks = buildMonthGrid(2026, 7); // August 2026
    expect(weeks.every((week) => week.length === 7)).toBe(true);
    expect(flatten(weeks).length % 7).toBe(0);
  });

  it('a month starting on Saturday (Aug 2026) pads 5 blank cells before day 1', () => {
    const weeks = buildMonthGrid(2026, 7);
    const firstWeek = weeks[0];
    expect(firstWeek.slice(0, 5).every((cell) => cell.day === null && !cell.inMonth)).toBe(true);
    expect(firstWeek[5]).toMatchObject({ day: 1, inMonth: true, date: '2026-08-01' });
    expect(firstWeek[6]).toMatchObject({ day: 2, inMonth: true, date: '2026-08-02' });
  });

  it('a month starting on Monday (Jun 2026) has no leading padding', () => {
    const weeks = buildMonthGrid(2026, 5); // June 2026
    expect(weeks[0][0]).toMatchObject({ day: 1, inMonth: true, date: '2026-06-01' });
  });

  it('a month starting on Sunday (Feb 2026) pads 6 blank cells before day 1', () => {
    const weeks = buildMonthGrid(2026, 1); // February 2026
    const firstWeek = weeks[0];
    expect(firstWeek.slice(0, 6).every((cell) => cell.day === null)).toBe(true);
    expect(firstWeek[6]).toMatchObject({ day: 1, inMonth: true, date: '2026-02-01' });
  });

  it('handles a Feb leap year (2024) with 29 days', () => {
    const weeks = buildMonthGrid(2024, 1);
    const inMonthDays = flatten(weeks)
      .filter((cell) => cell.inMonth)
      .map((cell) => cell.day);
    expect(inMonthDays).toEqual(Array.from({ length: 29 }, (_, i) => i + 1));
    expect(flatten(weeks).find((cell) => cell.date === '2024-02-29')).toBeTruthy();
  });

  it('handles a Feb non-leap year (2023) with 28 days', () => {
    const weeks = buildMonthGrid(2023, 1);
    const inMonthDays = flatten(weeks)
      .filter((cell) => cell.inMonth)
      .map((cell) => cell.day);
    expect(inMonthDays).toEqual(Array.from({ length: 28 }, (_, i) => i + 1));
    expect(flatten(weeks).some((cell) => cell.date === '2023-02-29')).toBe(false);
  });

  it('every in-month cell has a non-null date matching its day number', () => {
    const weeks = buildMonthGrid(2026, 7);
    for (const cell of flatten(weeks)) {
      if (cell.inMonth) {
        expect(cell.date).toBe(`2026-08-${String(cell.day).padStart(2, '0')}`);
      } else {
        expect(cell.date).toBeNull();
      }
    }
  });
});
