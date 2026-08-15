export type BodyZoneId = 'upperBelly' | 'left' | 'middle' | 'right' | 'lowerBelly';

export const BODY_ZONE_IDS: BodyZoneId[] = ['upperBelly', 'left', 'middle', 'right', 'lowerBelly'];

/** Matches the v2 mockup's plain-language labels (design/mockups-v2-teen.html Screen 06). */
export const BODY_ZONE_LABELS: Record<BodyZoneId, string> = {
  upperBelly: 'Upper belly',
  left: 'Left',
  middle: 'Middle',
  right: 'Right',
  lowerBelly: 'Lower belly',
};

export const OTHER_ZONE = 'other';

/** Adds/removes a zone from the selection — multi-select, per BACKLOG ST-112 AC #3. */
export function toggleZone(zones: string[], zoneId: BodyZoneId): string[] {
  return zones.includes(zoneId) ? zones.filter((zone) => zone !== zoneId) : [...zones, zoneId];
}

export function selectAllZones(): BodyZoneId[] {
  return [...BODY_ZONE_IDS];
}

export function isWholeBellySelected(zones: string[]): boolean {
  return BODY_ZONE_IDS.every((zoneId) => zones.includes(zoneId));
}
