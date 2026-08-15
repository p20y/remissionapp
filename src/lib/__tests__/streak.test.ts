import { countLoggedDays } from '../streak';

const TODAY = '2026-08-15';

describe('countLoggedDays', () => {
  it('returns 0 for empty history', () => {
    expect(countLoggedDays([], 14, TODAY)).toBe(0);
  });

  it('counts today itself when logged', () => {
    expect(countLoggedDays([{ date: TODAY }], 14, TODAY)).toBe(1);
  });

  it('counts every day in the window when all are logged', () => {
    const checkIns = Array.from({ length: 14 }, (_, i) => {
      const d = new Date(`${TODAY}T00:00:00`);
      d.setDate(d.getDate() - i);
      return { date: d.toISOString().slice(0, 10) };
    });
    expect(countLoggedDays(checkIns, 14, TODAY)).toBe(14);
  });

  it('handles gaps — only in-window logged dates count', () => {
    const checkIns = [{ date: '2026-08-15' }, { date: '2026-08-13' }, { date: '2026-08-10' }];
    expect(countLoggedDays(checkIns, 14, TODAY)).toBe(3);
  });

  it('ignores dates outside the window', () => {
    const checkIns = [{ date: TODAY }, { date: '2026-07-01' }];
    expect(countLoggedDays(checkIns, 14, TODAY)).toBe(1);
  });

  it('ignores duplicate dates for the same day (one check-in per day)', () => {
    const checkIns = [{ date: TODAY }, { date: TODAY }];
    expect(countLoggedDays(checkIns, 14, TODAY)).toBe(1);
  });

  it('a 14-day window reaches back exactly 13 days before today, not 14', () => {
    const thirteenDaysAgo = { date: '2026-08-02' }; // today - 13
    const fourteenDaysAgo = { date: '2026-08-01' }; // today - 14, outside the window
    expect(countLoggedDays([thirteenDaysAgo], 14, TODAY)).toBe(1);
    expect(countLoggedDays([fourteenDaysAgo], 14, TODAY)).toBe(0);
  });
});
