import { checkInSchema, checkInWriteSchema, type CheckInWrite } from '../checkIn';
import { dateStringSchema } from '../primitives';
import { profileWriteSchema } from '../profile';

const timestamps = {
  createdAt: { seconds: 1_700_000_000, nanoseconds: 0 },
  updatedAt: { seconds: 1_700_000_100, nanoseconds: 0 },
};

export const validCheckInWrite: CheckInWrite = {
  date: '2026-08-13',
  isFlare: false,
  pain: 3,
  fatigue: 2,
  bodyMap: { zones: ['lowerBelly'] },
  descriptors: ['cramping'],
  stool: {
    wentToday: true,
    frequencyCount: 1,
    bristolType: 4,
    observed: true,
    frequency: 'normal',
    bloodOrMucus: false,
    urgency: 'none',
    happening: [],
  },
  symptoms: {
    fever: false,
    nausea: false,
    medsTaken: true,
    appetite: 'ok',
    chips: [],
  },
  waterGlasses: 4,
  dayStatus: 'good',
};

describe('dateStringSchema', () => {
  it('accepts YYYY-MM-DD', () => {
    expect(dateStringSchema.parse('2026-02-01')).toBe('2026-02-01');
  });

  it('rejects non-ISO dates', () => {
    expect(dateStringSchema.safeParse('08/13/2026').success).toBe(false);
    expect(dateStringSchema.safeParse('2026-13-01').success).toBe(false);
  });
});

describe('checkInSchema', () => {
  it('parses a valid check-in', () => {
    expect(checkInSchema.parse({ ...validCheckInWrite, ...timestamps }).date).toBe('2026-08-13');
  });

  it('rejects bristolType outside 1–7', () => {
    const invalid = {
      ...validCheckInWrite,
      stool: { ...validCheckInWrite.stool, bristolType: 8 },
    };
    expect(checkInWriteSchema.safeParse(invalid).success).toBe(false);
  });

  it('rejects an unknown dayStatus', () => {
    expect(checkInWriteSchema.safeParse({ ...validCheckInWrite, dayStatus: 'ok' }).success).toBe(
      false
    );
  });
});

describe('profileWriteSchema', () => {
  it('parses a complete profile', () => {
    const profile = profileWriteSchema.parse({
      name: 'Anisha',
      age: 15,
      gender: 'female',
      diagnosis: 'crohns',
      isTeen: true,
      cycleTrackingEnabled: true,
      foodTriggers: ['dairy'],
      onboardingComplete: true,
    });
    expect(profile.isTeen).toBe(true);
  });

  it('allows diagnosis null (not sure yet)', () => {
    const profile = profileWriteSchema.parse({
      age: 12,
      diagnosis: null,
      isTeen: true,
      cycleTrackingEnabled: false,
      foodTriggers: [],
      onboardingComplete: true,
    });
    expect(profile.diagnosis).toBeNull();
  });
});
