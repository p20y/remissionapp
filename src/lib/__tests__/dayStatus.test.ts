import type { DayStatus } from '../../data/models/checkIn';
import { computeDayStatus, type DayStatusInput } from '../dayStatus';

const quietStool: DayStatusInput['stool'] = {
  bloodOrMucus: false,
  urgency: 'none',
  frequency: 'normal',
  bristolType: 4,
};

function input(overrides: Omit<Partial<DayStatusInput>, 'stool'> & { stool?: Partial<DayStatusInput['stool']> }): DayStatusInput {
  return {
    isFlare: false,
    pain: 0,
    ...overrides,
    stool: { ...quietStool, ...overrides.stool },
  };
}

describe('computeDayStatus', () => {
  const cases: Array<[string, DayStatusInput, DayStatus]> = [
    ['isFlare true is always flare, even with a quiet day', input({ isFlare: true, pain: 0 }), 'flare'],
    ['blood + severe urgency is flare', input({ stool: { bloodOrMucus: true, urgency: 'severe' } }), 'flare'],
    ['pain 7 is flare', input({ pain: 7 }), 'flare'],
    ['pain 10 is flare', input({ pain: 10 }), 'flare'],
    ['pain 6 is maybeFlare', input({ pain: 6 }), 'maybeFlare'],
    ['pain 4 is maybeFlare', input({ pain: 4 }), 'maybeFlare'],
    ['bristolType 6 is maybeFlare', input({ stool: { bristolType: 6 } }), 'maybeFlare'],
    ['bristolType 7 is maybeFlare', input({ stool: { bristolType: 7 } }), 'maybeFlare'],
    ['frequency frequent is maybeFlare', input({ stool: { frequency: 'frequent' } }), 'maybeFlare'],
    ['frequency severe is maybeFlare', input({ stool: { frequency: 'severe' } }), 'maybeFlare'],
    ['quiet day is good', input({}), 'good'],
    ['pain 3, bristol 5, increased frequency is good', input({ pain: 3, stool: { bristolType: 5, frequency: 'increased' } }), 'good'],
    ['null bristolType does not trigger maybeFlare', input({ stool: { bristolType: null } }), 'good'],
    ['blood without severe urgency is not flare', input({ stool: { bloodOrMucus: true, urgency: 'moderate' } }), 'good'],
    ['isFlare wins over maybe heuristics', input({ isFlare: true, pain: 4, stool: { bristolType: 6 } }), 'flare'],
    ['pain 7 wins over maybe heuristics', input({ pain: 7, stool: { frequency: 'frequent' } }), 'flare'],
  ];

  it.each(cases)('%s', (_name, given, expected) => {
    expect(computeDayStatus(given)).toBe(expected);
  });
});
