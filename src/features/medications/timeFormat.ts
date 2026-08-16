export interface TimeParts {
  hour24: number;
  minute: number;
}

export function parseTimeOfDay(hhmm: string): TimeParts {
  const [hour24, minute] = hhmm.split(':').map(Number);
  return { hour24, minute };
}

export function toTimeOfDay(hour24: number, minute: number): string {
  return `${String(hour24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

/** `'HH:mm'` -> `'8:00 am'` for display, since the schedule builder edits 12h + AM/PM. */
export function formatTimeOfDay(hhmm: string): string {
  const { hour24, minute } = parseTimeOfDay(hhmm);
  const meridiem = hour24 >= 12 ? 'pm' : 'am';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${meridiem}`;
}

/**
 * The next upcoming time-of-day from `times`, relative to `now` — used by
 * the medication card's "next scheduled dose time" (BACKLOG ST-201 AC #1).
 * Ignores which calendar days the schedule's frequency actually falls on;
 * that's ST-202/203 territory. Returns null when there are no times.
 */
export function nextScheduledTime(times: string[], now: Date = new Date()): string | null {
  if (times.length === 0) return null;

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const sorted = [...times].sort((a, b) => {
    const pa = parseTimeOfDay(a);
    const pb = parseTimeOfDay(b);
    return pa.hour24 * 60 + pa.minute - (pb.hour24 * 60 + pb.minute);
  });

  const upcoming = sorted.find((time) => {
    const { hour24, minute } = parseTimeOfDay(time);
    return hour24 * 60 + minute >= nowMinutes;
  });

  return upcoming ?? sorted[0];
}

/** "Morning"/"Afternoon"/"Evening"/"Night" — the taken-state label format BACKLOG ST-203 AC #1 quotes ("Morning ✓"). */
export function timeOfDayLabel(hhmm: string): string {
  const { hour24 } = parseTimeOfDay(hhmm);
  if (hour24 >= 5 && hour24 < 12) return 'Morning';
  if (hour24 >= 12 && hour24 < 17) return 'Afternoon';
  if (hour24 >= 17 && hour24 < 21) return 'Evening';
  return 'Night';
}
