import type { ChipOption } from '../../components';

/** Single source of truth for the injectable post-dose "reactions" chip list (BACKLOG ST-204 AC #2). */
export const REACTION_OPTIONS: ChipOption<string>[] = [
  { value: 'redness', label: 'Redness' },
  { value: 'swelling', label: 'Swelling' },
  { value: 'bruising', label: 'Bruising' },
  { value: 'itching', label: 'Itching' },
  { value: 'warmth', label: 'Warmth' },
  { value: 'bleeding', label: 'Bleeding' },
  { value: 'lump', label: 'Lump' },
];

/** Not a real reaction — selecting it reveals a free-text field (`otherText`), same pattern as symptomChips.ts. */
export const OTHER_REACTION_VALUE = 'other';
