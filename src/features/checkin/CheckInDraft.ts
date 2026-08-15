import type { BodyMap, Stool, Symptoms, Teen } from '../../data/models/checkIn';

/**
 * In-progress editing shape for the whole 5-step wizard — a superset of
 * `CheckInWrite` (src/data/models/checkIn.ts) that's always fully-populated
 * with neutral defaults rather than partial/optional, same convention as
 * OnboardingDraft. `dayStatus` is deliberately absent here: ST-116 computes
 * it from the rest of the draft right before saving, it's never edited
 * directly.
 *
 * ST-112 (pain/bodyMap/descriptors), ST-114 (stool), ST-115 (symptoms),
 * ST-231 (teen), and ST-116 (waterGlasses/weight/foodNote/notes) each own
 * filling in their slice of this shape — ST-111 just needs it to exist,
 * fully defaulted, so the wizard has something to persist from step one.
 */
export interface CheckInDraft {
  date: string;
  isFlare: boolean;
  pain: number;
  fatigue: number;
  bodyMap: BodyMap;
  descriptors: string[];
  stool: Stool;
  symptoms: Symptoms;
  teen?: Teen;
  waterGlasses: number;
  weight?: number;
  foodNote?: string;
  notes?: string;
}

export function createDefaultDraft(date: string, isFlare: boolean): CheckInDraft {
  return {
    date,
    isFlare,
    pain: 0,
    fatigue: 0,
    bodyMap: { zones: [] },
    descriptors: [],
    stool: {
      wentToday: true,
      frequencyCount: 0,
      frequency: 'normal',
      bristolType: 4, // "Smooth" — the typical/neutral type, not a guess at the user's actual day
      observed: true,
      bloodOrMucus: false,
      urgency: 'none',
      happening: [],
    },
    symptoms: {
      fever: false,
      nausea: false,
      medsTaken: false,
      appetite: 'ok',
      chips: [],
    },
    waterGlasses: 0,
  };
}
