export type CheckInStepId = 'pain' | 'bathroom' | 'symptoms' | 'teen' | 'wrapup';

/**
 * `teen` is included only for teen accounts (ST-101/ST-103's
 * `profile.isTeen`) — everyone else sees exactly 4 steps. Computed once
 * when the wizard opens (BACKLOG ST-111 AC #1), not re-derived mid-flow,
 * so the step list can't shift under the user while they're filling it in.
 */
export function computeSteps(isTeen: boolean): CheckInStepId[] {
  const steps: CheckInStepId[] = ['pain', 'bathroom', 'symptoms'];
  if (isTeen) {
    steps.push('teen');
  }
  steps.push('wrapup');
  return steps;
}

export const STEP_TITLES: Record<CheckInStepId, string> = {
  pain: 'Pain',
  bathroom: 'Bathroom & stool',
  symptoms: 'Other symptoms',
  teen: 'School & home life',
  wrapup: 'Wrap up',
};

/** What each step will actually contain once its own story lands — shown as placeholder copy until then. */
export const STEP_PLACEHOLDER_COPY: Record<CheckInStepId, string> = {
  pain: 'Pain, fatigue, and the tap-to-select body map land in ST-112 (plus ST-113 for draw mode).',
  bathroom: 'Visit count and the Bristol stool chart land in ST-114.', // unused once wired, kept for the Record's exhaustiveness
  symptoms: 'Fever, nausea, appetite, and the symptom chip list land in ST-115.', // unused once wired, kept for the Record's exhaustiveness
  teen: 'School, family, friends, and sleep questions land in ST-231.',
  wrapup: 'Water, weight, notes, Save, and dayStatus land in ST-116.',
};
