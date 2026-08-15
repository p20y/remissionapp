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
