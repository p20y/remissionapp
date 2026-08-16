import { computeAdherence, formatAdherenceCopy } from '../adherence';

const TODAY = '2026-08-30';

describe('computeAdherence', () => {
  it('zero-scheduled edge: no medications -> null ratio', () => {
    const result = computeAdherence([], {}, 30, TODAY);
    expect(result).toEqual({ taken: 0, scheduled: 0, ratio: null });
  });

  it('a once-daily medication present the whole window: scheduled === windowDays', () => {
    const med = {
      id: 'med-1',
      schedule: { frequency: 'daily' as const, times: ['08:00'] },
      createdDate: '2026-07-01',
    };
    const result = computeAdherence([med], { 'med-1': 27 }, 30, TODAY);
    expect(result.scheduled).toBe(30);
    expect(result.taken).toBe(27);
    expect(result.ratio).toBeCloseTo(27 / 30);
  });

  it('partial window: a medication added mid-window only contributes from its createdDate', () => {
    const med = {
      id: 'med-1',
      schedule: { frequency: 'daily' as const, times: ['08:00'] },
      createdDate: '2026-08-21', // 10 days before TODAY, inclusive
    };
    const result = computeAdherence([med], { 'med-1': 8 }, 30, TODAY);
    expect(result.scheduled).toBe(10);
    expect(result.taken).toBe(8);
  });

  it('sums scheduled/taken across multiple medications', () => {
    const daily = { id: 'daily', schedule: { frequency: 'daily' as const, times: ['08:00'] }, createdDate: '2026-08-01' };
    const weekly = { id: 'weekly', schedule: { frequency: 'weekly' as const, times: ['09:00'] }, createdDate: '2026-08-01' };
    const result = computeAdherence([daily, weekly], { daily: 25, weekly: 3 }, 30, TODAY);
    // daily: 30 scheduled days; weekly (Aug 1 is a Saturday): Aug 1/8/15/22/29 = 5 in a 30-day window.
    expect(result.scheduled).toBe(35);
    expect(result.taken).toBe(28);
  });

  it('a medication with no taken-count entry contributes 0 taken, not undefined/NaN', () => {
    const med = { id: 'med-1', schedule: { frequency: 'daily' as const, times: ['08:00'] }, createdDate: '2026-08-01' };
    const result = computeAdherence([med], {}, 30, TODAY);
    expect(result.taken).toBe(0);
    expect(Number.isNaN(result.ratio)).toBe(false);
  });
});

describe('formatAdherenceCopy', () => {
  it('shows the em-dash when nothing was scheduled', () => {
    expect(formatAdherenceCopy({ taken: 0, scheduled: 0, ratio: null })).toBe('—');
  });

  it('renders the v2 sentence with the real counts', () => {
    expect(formatAdherenceCopy({ taken: 27, scheduled: 30, ratio: 0.9 })).toBe('Taken 27 of your last 30 doses.');
  });
});
