import { createDefaultDraft, draftToMealLogCreate, isDraftValid } from '../MealLogDraft';

describe('createDefaultDraft', () => {
  it('defaults portion to medium, water off, and mealType from the given time', () => {
    const draft = createDefaultDraft(new Date('2026-08-15T09:00:00'));
    expect(draft.portion).toBe('medium');
    expect(draft.withWater).toBe(false);
    expect(draft.freeText).toBe('');
    expect(draft.mealType).toBe('breakfast');
    expect(draft.time).toEqual(new Date('2026-08-15T09:00:00'));
  });
});

describe('isDraftValid', () => {
  it('is false when freeText is empty or whitespace-only', () => {
    const draft = createDefaultDraft();
    expect(isDraftValid(draft)).toBe(false);
    expect(isDraftValid({ ...draft, freeText: '   ' })).toBe(false);
  });

  it('is true once freeText has content', () => {
    const draft = createDefaultDraft();
    expect(isDraftValid({ ...draft, freeText: 'Oatmeal' })).toBe(true);
  });
});

describe('draftToMealLogCreate', () => {
  it('trims freeText/notes, drops empty notes, and always starts matchedTriggers empty', () => {
    const draft = createDefaultDraft(new Date('2026-08-15T09:00:00'));
    const write = draftToMealLogCreate(
      { ...draft, freeText: ' Oatmeal ', notes: '  ', withWater: true },
      '2026-08-15'
    );
    expect(write).toEqual({
      date: '2026-08-15',
      mealType: 'breakfast',
      freeText: 'Oatmeal',
      matchedTriggers: [],
      portion: 'medium',
      time: new Date('2026-08-15T09:00:00'),
      withWater: true,
      notes: undefined,
    });
  });

  it('keeps non-empty notes', () => {
    const draft = createDefaultDraft(new Date('2026-08-15T09:00:00'));
    const write = draftToMealLogCreate({ ...draft, freeText: 'Toast', notes: 'felt fine' }, '2026-08-15');
    expect(write.notes).toBe('felt fine');
  });
});
