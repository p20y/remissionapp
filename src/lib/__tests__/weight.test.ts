import { fromStoredLbs, toStoredLbs } from '../weight';

describe('weight conversion', () => {
  it('stores kg as lbs', () => {
    expect(toStoredLbs(10, 'kg')).toBe(22);
  });

  it('stores lbs unchanged (one decimal)', () => {
    expect(toStoredLbs(150.24, 'lbs')).toBe(150.2);
  });

  it('converts stored lbs back to kg', () => {
    expect(fromStoredLbs(22, 'kg')).toBe(10);
  });
});
