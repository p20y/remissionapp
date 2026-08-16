import type { MealLogRecord } from '../../data/repos/mealLogRepo';

export interface MealLogDayGroup {
  date: string;
  entries: MealLogRecord[];
}

/** Groups by `date`, most recent day first, entries within a day most recent time first (BACKLOG ST-211 AC #3). */
export function groupMealLogsByDay(records: MealLogRecord[]): MealLogDayGroup[] {
  const byDate = new Map<string, MealLogRecord[]>();
  for (const record of records) {
    const list = byDate.get(record.date);
    if (list) {
      list.push(record);
    } else {
      byDate.set(record.date, [record]);
    }
  }

  return Array.from(byDate.entries())
    .sort(([a], [b]) => (a < b ? 1 : a > b ? -1 : 0))
    .map(([date, entries]) => ({
      date,
      entries: [...entries].sort((a, b) => b.time.seconds - a.time.seconds),
    }));
}
