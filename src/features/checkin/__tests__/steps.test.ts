import { computeSteps } from '../steps';

describe('computeSteps', () => {
  it('returns 4 steps for non-teen accounts, without "teen"', () => {
    const steps = computeSteps(false);
    expect(steps).toEqual(['pain', 'bathroom', 'symptoms', 'wrapup']);
    expect(steps).not.toContain('teen');
  });

  it('returns 5 steps for teen accounts, with "teen" placed before wrapup', () => {
    const steps = computeSteps(true);
    expect(steps).toEqual(['pain', 'bathroom', 'symptoms', 'teen', 'wrapup']);
  });
});
