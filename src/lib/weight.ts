const LBS_PER_KG = 2.2046226218;

export type WeightUnit = 'lbs' | 'kg';

/** Store weight as pounds. Round to one decimal so kg round-trips cleanly enough for a log. */
export function toStoredLbs(value: number, unit: WeightUnit): number {
  const lbs = unit === 'kg' ? value * LBS_PER_KG : value;
  return Math.round(lbs * 10) / 10;
}

export function fromStoredLbs(lbs: number, unit: WeightUnit): number {
  const value = unit === 'kg' ? lbs / LBS_PER_KG : lbs;
  return Math.round(value * 10) / 10;
}
