import type { MealLogRecord } from '../../../data/repos/mealLogRepo';
import { groupMealLogsByDay } from '../groupMealLogsByDay';

function makeEntry(overrides: Partial<MealLogRecord> = {}): MealLogRecord {
  return {
    id: 'meal-1',
    date: '2026-08-15',
    mealType: 'breakfast',
    freeText: 'Oatmeal',
    matchedTriggers: [],
    portion: 'medium',
    time: { seconds: 1_755_000_000, nanoseconds: 0 },
    withWater: false,
    createdAt: { seconds: 1_755_000_000, nanoseconds: 0 },
    updatedAt: { seconds: 1_755_000_000, nanoseconds: 0 },
    ...overrides,
  };
}

describe('groupMealLogsByDay', () => {
  it('returns an empty array for no entries', () => {
    expect(groupMealLogsByDay([])).toEqual([]);
  });

  it('groups entries by date', () => {
    const groups = groupMealLogsByDay([
      makeEntry({ id: 'a', date: '2026-08-14' }),
      makeEntry({ id: 'b', date: '2026-08-15' }),
      makeEntry({ id: 'c', date: '2026-08-14' }),
    ]);
    expect(groups).toHaveLength(2);
    expect(groups.find((g) => g.date === '2026-08-14')?.entries).toHaveLength(2);
    expect(groups.find((g) => g.date === '2026-08-15')?.entries).toHaveLength(1);
  });

  it('orders days most recent first', () => {
    const groups = groupMealLogsByDay([
      makeEntry({ id: 'a', date: '2026-08-01' }),
      makeEntry({ id: 'b', date: '2026-08-15' }),
      makeEntry({ id: 'c', date: '2026-08-08' }),
    ]);
    expect(groups.map((g) => g.date)).toEqual(['2026-08-15', '2026-08-08', '2026-08-01']);
  });

  it('orders entries within a day most recent time first', () => {
    const groups = groupMealLogsByDay([
      makeEntry({ id: 'early', time: { seconds: 100, nanoseconds: 0 } }),
      makeEntry({ id: 'late', time: { seconds: 300, nanoseconds: 0 } }),
      makeEntry({ id: 'mid', time: { seconds: 200, nanoseconds: 0 } }),
    ]);
    expect(groups[0].entries.map((e) => e.id)).toEqual(['late', 'mid', 'early']);
  });
});
