import { addDays, toDateString, todayDateString } from './dates';

export interface StreakCheckIn {
  date: string;
}

/**
 * Gentle streak (BACKLOG ST-121 AC #1): how many of the last `windowDays`
 * calendar days, ending on `today` and inclusive of it, have a matching
 * check-in date. Deliberately not a breakable consecutive-day count — a
 * missed day just doesn't count, it doesn't reset anything.
 */
export function countLoggedDays(
  checkIns: StreakCheckIn[],
  windowDays: number,
  today: string = todayDateString()
): number {
  const loggedDates = new Set(checkIns.map((c) => c.date));
  const end = new Date(`${today}T00:00:00`);

  let count = 0;
  for (let i = 0; i < windowDays; i++) {
    if (loggedDates.has(toDateString(addDays(end, -i)))) {
      count++;
    }
  }
  return count;
}
