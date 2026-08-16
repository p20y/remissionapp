export interface PostDoseBoxOption {
  value: string;
  label: string;
}

/** Single source of truth for the oral post-dose "any of these?" box grid (BACKLOG ST-205 AC #2). */
export const POST_DOSE_BOX_OPTIONS: PostDoseBoxOption[] = [
  { value: 'nausea', label: 'Nausea' },
  { value: 'stomach_pain', label: 'Stomach pain' },
  { value: 'headache', label: 'Headache' },
  { value: 'dizziness', label: 'Dizziness' },
  { value: 'fatigue', label: 'Fatigue' },
  { value: 'diarrhea', label: 'Diarrhea' },
];

/** Not a real symptom box — selecting it reveals a free-text field (`otherText`), same pattern as symptomChips.ts/postDoseReactions.ts. */
export const OTHER_BOX_VALUE = 'other';
