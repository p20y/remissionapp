import { BODY_ZONE_IDS, isWholeBellySelected, selectAllZones, toggleZone } from '../zones';

describe('toggleZone', () => {
  it('adds a zone that is not yet selected', () => {
    expect(toggleZone([], 'left')).toEqual(['left']);
    expect(toggleZone(['left'], 'right')).toEqual(['left', 'right']);
  });

  it('removes a zone that is already selected', () => {
    expect(toggleZone(['left', 'right'], 'left')).toEqual(['right']);
  });

  it('leaves other selections untouched', () => {
    expect(toggleZone(['upperBelly', 'middle'], 'lowerBelly')).toEqual(['upperBelly', 'middle', 'lowerBelly']);
  });
});

describe('selectAllZones', () => {
  it('returns all five zone ids', () => {
    expect(selectAllZones()).toEqual(BODY_ZONE_IDS);
    expect(selectAllZones()).toHaveLength(5);
  });
});

describe('isWholeBellySelected', () => {
  it('is false when any zone is missing', () => {
    expect(isWholeBellySelected(['upperBelly', 'left', 'middle', 'right'])).toBe(false);
  });

  it('is true once all five zones are present, regardless of order or extras', () => {
    expect(isWholeBellySelected(selectAllZones())).toBe(true);
    expect(isWholeBellySelected(['other', ...selectAllZones().reverse()])).toBe(true);
  });
});
