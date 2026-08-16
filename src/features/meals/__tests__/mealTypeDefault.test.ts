import { defaultMealTypeFor } from '../mealTypeDefault';

describe('defaultMealTypeFor', () => {
  it('defaults to breakfast in the morning', () => {
    expect(defaultMealTypeFor(6)).toBe('breakfast');
    expect(defaultMealTypeFor(10)).toBe('breakfast');
  });

  it('defaults to lunch around midday', () => {
    expect(defaultMealTypeFor(11)).toBe('lunch');
    expect(defaultMealTypeFor(14)).toBe('lunch');
  });

  it('defaults to dinner in the evening', () => {
    expect(defaultMealTypeFor(15)).toBe('dinner');
    expect(defaultMealTypeFor(20)).toBe('dinner');
  });

  it('defaults to snack late at night', () => {
    expect(defaultMealTypeFor(21)).toBe('snack');
    expect(defaultMealTypeFor(2)).toBe('snack');
  });
});
