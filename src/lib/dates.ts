/** Formats a Date as the `YYYY-MM-DD` string convention used throughout (see ARCHITECTURE §4) — local calendar day, not UTC, so it matches what the device clock shows the user. */
export function toDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function todayDateString(): string {
  return toDateString(new Date());
}

/** New Date offset by `delta` calendar days (negative goes backward). Does not mutate `date`. */
export function addDays(date: Date, delta: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + delta);
  return next;
}

/** Calendar days from `fromDate` to `toDate` (both `YYYY-MM-DD`), positive when `toDate` is later. Rounded to absorb any DST hour shift. */
export function diffInDays(fromDate: string, toDate: string): number {
  const from = new Date(`${fromDate}T00:00:00`);
  const to = new Date(`${toDate}T00:00:00`);
  return Math.round((to.getTime() - from.getTime()) / (24 * 60 * 60 * 1000));
}
