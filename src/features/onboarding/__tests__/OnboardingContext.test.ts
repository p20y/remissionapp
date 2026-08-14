import { isTeenAge } from '../OnboardingContext';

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
