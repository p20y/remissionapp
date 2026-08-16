import { isScheduledOnDate, materializeDoses } from '../materializeDoses';

describe('materializeDoses — daily', () => {
  const med = {
    schedule: { frequency: 'daily' as const, times: ['08:00', '20:00'] },
    createdDate: '2026-08-01',
  };

  it('returns one slot per time, every day from createdDate onward', () => {
    expect(materializeDoses(med, '2026-08-01')).toEqual([{ time: '08:00' }, { time: '20:00' }]);
    expect(materializeDoses(med, '2026-08-15')).toEqual([{ time: '08:00' }, { time: '20:00' }]);
  });

  it('returns nothing before the medication existed', () => {
    expect(materializeDoses(med, '2026-07-31')).toEqual([]);
  });
});

describe('materializeDoses — every_n_days', () => {
  const med = {
    schedule: { frequency: 'every_n_days' as const, times: ['18:00'], everyNDays: 14 },
    createdDate: '2026-08-01',
  };

  it('is active on the anchor day and every N days after', () => {
    expect(materializeDoses(med, '2026-08-01')).toEqual([{ time: '18:00' }]);
    expect(materializeDoses(med, '2026-08-15')).toEqual([{ time: '18:00' }]);
    expect(materializeDoses(med, '2026-08-29')).toEqual([{ time: '18:00' }]);
  });

  it('is inactive on days that are not a multiple of N from the anchor', () => {
    expect(materializeDoses(med, '2026-08-02')).toEqual([]);
    expect(materializeDoses(med, '2026-08-14')).toEqual([]);
    expect(materializeDoses(med, '2026-08-16')).toEqual([]);
  });

  it('treats a missing/invalid everyNDays as 1 (defensive default, not a crash)', () => {
    const noInterval = { schedule: { frequency: 'every_n_days' as const, times: ['08:00'] }, createdDate: '2026-08-01' };
    expect(materializeDoses(noInterval, '2026-08-02')).toEqual([{ time: '08:00' }]);
  });
});

describe('materializeDoses — weekly', () => {
  const med = {
    schedule: { frequency: 'weekly' as const, times: ['09:00'] },
    createdDate: '2026-08-01', // a Saturday
  };

  it('is active on the anchor weekday and every 7 days after', () => {
    expect(materializeDoses(med, '2026-08-01')).toEqual([{ time: '09:00' }]);
    expect(materializeDoses(med, '2026-08-08')).toEqual([{ time: '09:00' }]);
    expect(materializeDoses(med, '2026-08-15')).toEqual([{ time: '09:00' }]);
  });

  it('is inactive on other weekdays', () => {
    expect(materializeDoses(med, '2026-08-02')).toEqual([]);
    expect(materializeDoses(med, '2026-08-09')).toEqual([]);
  });
});

describe('isScheduledOnDate', () => {
  it('is false for any date before createdDate, regardless of frequency', () => {
    const med = { schedule: { frequency: 'daily' as const, times: ['08:00'] }, createdDate: '2026-08-10' };
    expect(isScheduledOnDate(med, '2026-08-09')).toBe(false);
    expect(isScheduledOnDate(med, '2026-08-10')).toBe(true);
  });
});
