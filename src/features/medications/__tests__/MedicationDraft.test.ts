import { createDefaultDraft, draftToMedicationWrite, validateMedicationDraft } from '../MedicationDraft';

describe('validateMedicationDraft', () => {
  it('requires a non-empty name', () => {
    const draft = { ...createDefaultDraft(), times: ['08:00'] };
    expect(validateMedicationDraft(draft).name).toBe('Name is required.');
    expect(validateMedicationDraft({ ...draft, name: '  ' }).name).toBeTruthy();
    expect(validateMedicationDraft({ ...draft, name: 'Humira' }).name).toBeUndefined();
  });

  it('requires at least one time for daily frequency', () => {
    const draft = { ...createDefaultDraft(), name: 'Humira', frequency: 'daily' as const, times: [] };
    expect(validateMedicationDraft(draft).times).toBeTruthy();
    expect(validateMedicationDraft({ ...draft, times: ['08:00'] }).times).toBeUndefined();
  });

  it('requires at least one time for weekly frequency', () => {
    const draft = { ...createDefaultDraft(), name: 'Humira', frequency: 'weekly' as const, times: [] };
    expect(validateMedicationDraft(draft).times).toBeTruthy();
  });

  it('does not require a time for every_n_days frequency', () => {
    const draft = { ...createDefaultDraft(), name: 'Humira', frequency: 'every_n_days' as const, times: [] };
    expect(validateMedicationDraft(draft).times).toBeUndefined();
  });

  it('returns no errors for a valid draft', () => {
    const draft = { ...createDefaultDraft(), name: 'Humira', times: ['08:00'] };
    expect(validateMedicationDraft(draft)).toEqual({});
  });
});

describe('draftToMedicationWrite', () => {
  it('trims name/dose and omits everyNDays for non-every_n_days frequencies', () => {
    const draft = { ...createDefaultDraft(), name: ' Humira ', dose: ' 40 mg ', times: ['08:00'] };
    const write = draftToMedicationWrite(draft);
    expect(write.name).toBe('Humira');
    expect(write.dose).toBe('40 mg');
    expect(write.schedule.everyNDays).toBeUndefined();
  });

  it('includes everyNDays only for every_n_days frequency', () => {
    const draft = { ...createDefaultDraft(), name: 'Humira', frequency: 'every_n_days' as const, everyNDays: 14 };
    expect(draftToMedicationWrite(draft).schedule.everyNDays).toBe(14);
  });

  it('includes nextSite only for injectable type', () => {
    const injectable = { ...createDefaultDraft(), name: 'Humira', type: 'injectable' as const, nextSite: 'left_thigh' };
    expect(draftToMedicationWrite(injectable).nextSite).toBe('left_thigh');

    const pill = { ...createDefaultDraft(), name: 'Mesalamine', type: 'pill' as const, nextSite: 'left_thigh' };
    expect(draftToMedicationWrite(pill).nextSite).toBeUndefined();
  });
});
