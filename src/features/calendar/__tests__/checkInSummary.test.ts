import { summarizeCheckIn } from '../checkInSummary';

describe('summarizeCheckIn', () => {
  it('formats pain and bathroom visits, no flare segment when not a flare', () => {
    expect(summarizeCheckIn({ pain: 6, isFlare: false, stool: { frequencyCount: 5 } })).toBe(
      'Pain 6 · 5 bathroom visits'
    );
  });

  it('appends "flare logged" when isFlare is true', () => {
    expect(summarizeCheckIn({ pain: 8, isFlare: true, stool: { frequencyCount: 2 } })).toBe(
      'Pain 8 · 2 bathroom visits · flare logged'
    );
  });

  it('singularizes "1 bathroom visit"', () => {
    expect(summarizeCheckIn({ pain: 1, isFlare: false, stool: { frequencyCount: 1 } })).toBe(
      'Pain 1 · 1 bathroom visit'
    );
  });

  it('handles 0 bathroom visits', () => {
    expect(summarizeCheckIn({ pain: 0, isFlare: false, stool: { frequencyCount: 0 } })).toBe(
      'Pain 0 · 0 bathroom visits'
    );
  });
});
