import { INJECTION_SITES, injectionSiteLabel, nextInjectionSite } from '../injectionSites';

describe('INJECTION_SITES', () => {
  it('has exactly 7 options', () => {
    expect(INJECTION_SITES).toHaveLength(7);
  });
});

describe('injectionSiteLabel', () => {
  it('returns the display label for a known site', () => {
    expect(injectionSiteLabel('left_thigh')).toBe('Left thigh');
  });

  it('falls back to the raw value for an unknown site', () => {
    expect(injectionSiteLabel('mystery')).toBe('mystery');
  });
});

describe('nextInjectionSite', () => {
  it('starts the rotation at the first site when current is undefined', () => {
    expect(nextInjectionSite(undefined)).toBe('left_thigh');
  });

  it('advances to the following site in order', () => {
    expect(nextInjectionSite('left_thigh')).toBe('right_thigh');
    expect(nextInjectionSite('right_abdomen')).toBe('left_arm');
  });

  it('wraps from the last site back to the first', () => {
    expect(nextInjectionSite('other')).toBe('left_thigh');
  });

  it('restarts the rotation for an unrecognized current site', () => {
    expect(nextInjectionSite('unknown')).toBe('left_thigh');
  });
});
