import type { ChipOption } from '../../../components';

/**
 * Single source of truth for the "Anything else physical?" chip list
 * (BACKLOG ST-115 AC #3/#4) — stable snake_case values are what's stored
 * in `symptoms.chips`; `label` is the only place the display copy lives.
 */
export const SYMPTOM_CHIP_OPTIONS: ChipOption<string>[] = [
  { value: 'bloating', label: 'Bloating' },
  { value: 'gas', label: 'Gas' },
  { value: 'mouth_sores', label: 'Mouth sores' },
  { value: 'joint_pain_swelling', label: 'Joint pain or swelling' },
  { value: 'skin_rashes_sores', label: 'Skin rashes or sores' },
  { value: 'red_irritated_eyes', label: 'Red, painful or irritated eyes' },
  { value: 'extreme_tiredness', label: 'Extreme tiredness, low energy' },
  { value: 'losing_weight', label: 'Losing weight without trying' },
  { value: 'not_wanting_to_eat', label: 'Not wanting to eat' },
  { value: 'low_fever', label: 'Low fever' },
  { value: 'bad_breath', label: 'Bad breath' },
];

/** Not part of `symptoms.chips`' normal options — selecting it reveals a free-text field (`symptoms.otherText`). */
export const OTHER_SYMPTOM_VALUE = 'other';
