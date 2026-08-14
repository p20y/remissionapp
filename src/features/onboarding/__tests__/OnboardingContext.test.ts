import { addFoodTrigger, deriveProfileFlags, isTeenAge, normalizeTrigger } from '../OnboardingContext';

describe('isTeenAge', () => {
  it.each([
    [10, false],
    [11, true],
    [15, true],
    [18, true],
    [19, false],
    [5, false],
    [99, false],
  ])('isTeenAge(%i) === %s', (age, expected) => {
    expect(isTeenAge(age)).toBe(expected);
  });
});

describe('deriveProfileFlags', () => {
  it.each([
    [10, true, false],
    [10, false, false],
    [11, true, true],
    [11, false, false],
    [18, true, true],
    [18, false, false],
    [19, true, false],
    [19, false, false],
  ])('deriveProfileFlags(age=%i, optIn=%s).isTeen === %s', (age, optIn, expectedIsTeen) => {
    expect(deriveProfileFlags(age, optIn).isTeen).toBe(expectedIsTeen);
  });
});

describe('normalizeTrigger', () => {
  it('trims and lowercases', () => {
    expect(normalizeTrigger('  Dairy  ')).toBe('dairy');
    expect(normalizeTrigger('SPICY Food')).toBe('spicy food');
  });
});

describe('addFoodTrigger', () => {
  it('adds a new normalized trigger', () => {
    expect(addFoodTrigger(['dairy'], 'Gluten')).toEqual(['dairy', 'gluten']);
  });

  it('dedupes case-insensitively against existing entries', () => {
    const existing = ['dairy'];
    expect(addFoodTrigger(existing, 'DAIRY')).toEqual(['dairy']);
    expect(addFoodTrigger(existing, '  dairy ')).toEqual(['dairy']);
  });

  it('returns the same array reference when there is nothing to add', () => {
    const existing = ['dairy'];
    expect(addFoodTrigger(existing, 'dairy')).toBe(existing);
    expect(addFoodTrigger(existing, '   ')).toBe(existing);
    expect(addFoodTrigger(existing, '')).toBe(existing);
  });

  it('ignores whitespace-only input', () => {
    expect(addFoodTrigger([], '   ')).toEqual([]);
  });
});
