import type { Stool } from '../../../../data/models/checkIn';
import { bristolSeverityTone, currentBristolCard, stoolPatchForCard } from '../bristolTypes';

const baseStool: Stool = {
  wentToday: true,
  frequencyCount: 3,
  frequency: 'normal',
  bristolType: 4,
  observed: true,
  bloodOrMucus: false,
  urgency: 'none',
  happening: [],
};

describe('bristolSeverityTone', () => {
  it('types 3 and 4 are good', () => {
    expect(bristolSeverityTone(3)).toBe('good');
    expect(bristolSeverityTone(4)).toBe('good');
  });

  it('types 1, 2, 5, 6 are maybe', () => {
    expect(bristolSeverityTone(1)).toBe('maybe');
    expect(bristolSeverityTone(2)).toBe('maybe');
    expect(bristolSeverityTone(5)).toBe('maybe');
    expect(bristolSeverityTone(6)).toBe('maybe');
  });

  it('type 7 is flare', () => {
    expect(bristolSeverityTone(7)).toBe('flare');
  });
});

describe('currentBristolCard', () => {
  it('returns the numbered type when observed', () => {
    expect(currentBristolCard(baseStool)).toBe(4);
  });

  it('returns "didntLook" when wentToday but not observed', () => {
    expect(currentBristolCard({ ...baseStool, bristolType: null, observed: false })).toBe('didntLook');
  });

  it('returns "didntGo" when wentToday is false, regardless of other fields', () => {
    expect(currentBristolCard({ ...baseStool, wentToday: false, bristolType: null })).toBe('didntGo');
  });
});

describe('stoolPatchForCard', () => {
  it('picking a numbered type sets bristolType/observed/wentToday', () => {
    const next = stoolPatchForCard({ ...baseStool, wentToday: false, bristolType: null, observed: false }, 6);
    expect(next.wentToday).toBe(true);
    expect(next.bristolType).toBe(6);
    expect(next.observed).toBe(true);
  });

  it('picking "didntLook" clears bristolType/observed but keeps wentToday true', () => {
    const next = stoolPatchForCard(baseStool, 'didntLook');
    expect(next.wentToday).toBe(true);
    expect(next.bristolType).toBeNull();
    expect(next.observed).toBe(false);
  });

  it('picking "didntGo" resets frequency, blood/mucus, urgency, and happening', () => {
    const dirty: Stool = {
      wentToday: true,
      frequencyCount: 7,
      frequency: 'frequent',
      bristolType: 7,
      observed: true,
      bloodOrMucus: true,
      urgency: 'severe',
      happening: ['belly_cramps'],
    };
    const next = stoolPatchForCard(dirty, 'didntGo');
    expect(next).toEqual({
      wentToday: false,
      frequencyCount: 0,
      frequency: 'normal',
      bristolType: null,
      observed: false,
      bloodOrMucus: false,
      urgency: 'none',
      happening: [],
    });
  });
});
