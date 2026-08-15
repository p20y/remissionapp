import { toDateString } from '../../lib/dates';

export interface MonthGridCell {
  /** `YYYY-MM-DD`, or null for a padding cell outside the month. */
  date: string | null;
  /** Day-of-month number, or null for a padding cell. */
  day: number | null;
  inMonth: boolean;
}

/**
 * Monday-first month grid (BACKLOG ST-131 AC #1) — weeks of 7 cells each,
 * padded at the start/end with blank (non-interactive) cells so the grid is
 * always a whole number of weeks. Padding cells intentionally carry no
 * adjacent-month day number, matching the mockup (a leading/trailing blank,
 * not "Jul 31").
 */
export function buildMonthGrid(year: number, month: number): MonthGridCell[][] {
  const firstOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = (firstOfMonth.getDay() + 6) % 7; // Date#getDay() is 0=Sun..6=Sat; shift to 0=Mon..6=Sun

  const cells: MonthGridCell[] = [];
  for (let i = 0; i < firstWeekday; i++) {
    cells.push({ date: null, day: null, inMonth: false });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({ date: toDateString(new Date(year, month, day)), day, inMonth: true });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ date: null, day: null, inMonth: false });
  }

  const weeks: MonthGridCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}
