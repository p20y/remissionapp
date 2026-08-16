import { fireEvent, render } from '@testing-library/react-native';

import type { DoseRecord, MedicationRecord } from '../../../data/repos/medicationRepo';
import MedicationsListScreen, { type MedicationsListScreenProps } from '../MedicationsListScreen';

function makeMedication(overrides: Partial<MedicationRecord> = {}): MedicationRecord {
  return {
    id: 'med-1',
    name: 'Humira',
    type: 'injectable',
    dose: '40 mg',
    schedule: { frequency: 'every_n_days', times: ['18:00'], everyNDays: 14 },
    reminderEnabled: true,
    nextSite: 'left_thigh',
    createdAt: { seconds: 1_700_000_000, nanoseconds: 0 },
    updatedAt: { seconds: 1_700_000_000, nanoseconds: 0 },
    ...overrides,
  };
}

function makeDose(overrides: Partial<DoseRecord> = {}): DoseRecord {
  return {
    id: '2026-08-15_18:00',
    scheduledFor: { seconds: new Date('2026-08-15T18:00:00').getTime() / 1000, nanoseconds: 0 },
    createdAt: { seconds: 1_700_000_000, nanoseconds: 0 },
    updatedAt: { seconds: 1_700_000_000, nanoseconds: 0 },
    ...overrides,
  };
}

function renderScreen(overrides: Partial<MedicationsListScreenProps> = {}) {
  const props: MedicationsListScreenProps = {
    medications: [],
    loading: false,
    dosesByMedId: {},
    adherenceCopy: '—',
    postDosePrompt: null,
    onAddMedication: jest.fn(),
    onEditMedication: jest.fn(),
    onMarkDoseTaken: jest.fn(),
    onUndoDoseTaken: jest.fn(),
    onOpenPostDosePrompt: jest.fn(),
    onSkipPostDosePrompt: jest.fn(),
    onEditPostDoseLog: jest.fn(),
    ...overrides,
  };
  return { ...render(<MedicationsListScreen {...props} />), props };
}

describe('MedicationsListScreen', () => {
  it('shows a loading placeholder while loading', () => {
    const { getByLabelText, queryByText } = renderScreen({ loading: true });
    expect(getByLabelText('Loading medications')).toBeTruthy();
    expect(queryByText('No medications yet. Add one to start tracking doses and reminders.')).toBeNull();
  });

  it('shows an empty state when there are no medications', () => {
    const { getByText } = renderScreen();
    expect(getByText('No medications yet. Add one to start tracking doses and reminders.')).toBeTruthy();
  });

  it('shows "—" for adherence when nothing has been scheduled yet', () => {
    const { getByText } = renderScreen({ adherenceCopy: '—' });
    expect(getByText('—')).toBeTruthy();
  });

  it('shows the real adherence copy once computed', () => {
    const { getByText } = renderScreen({ adherenceCopy: 'Taken 27 of your last 30 doses.' });
    expect(getByText('Taken 27 of your last 30 doses.')).toBeTruthy();
  });

  it('renders a card per medication and opens it for editing on press', () => {
    const onEditMedication = jest.fn();
    const { getByLabelText } = renderScreen({ medications: [makeMedication()], onEditMedication });

    fireEvent.press(getByLabelText('Humira, Injectable'));
    expect(onEditMedication).toHaveBeenCalledWith('med-1');
  });

  it('"Add medication" calls onAddMedication', () => {
    const onAddMedication = jest.fn();
    const { getByLabelText } = renderScreen({ onAddMedication });

    fireEvent.press(getByLabelText('Add medication'));
    expect(onAddMedication).toHaveBeenCalledTimes(1);
  });

  it('passes each medication its own doses and forwards mark/undo with the medication id', () => {
    const onMarkDoseTaken = jest.fn();
    const { getByLabelText } = renderScreen({
      medications: [makeMedication()],
      dosesByMedId: { 'med-1': [makeDose()] },
      onMarkDoseTaken,
    });

    fireEvent.press(getByLabelText("I took evening's dose"));
    expect(onMarkDoseTaken).toHaveBeenCalledWith('med-1', '2026-08-15_18:00');
  });

  it('shows the post-dose prompt when set, and wires Open/Skip', () => {
    const onOpenPostDosePrompt = jest.fn();
    const onSkipPostDosePrompt = jest.fn();
    const { getByText, getByLabelText } = renderScreen({
      postDosePrompt: { medicationId: 'med-1', doseId: '2026-08-15_18:00' },
      onOpenPostDosePrompt,
      onSkipPostDosePrompt,
    });

    expect(getByText('Two quick questions about how the spot feels — 10 seconds')).toBeTruthy();
    fireEvent.press(getByLabelText('Open'));
    expect(onOpenPostDosePrompt).toHaveBeenCalledTimes(1);
    fireEvent.press(getByLabelText('Skip'));
    expect(onSkipPostDosePrompt).toHaveBeenCalledTimes(1);
  });

  it('hides the post-dose prompt when not set', () => {
    const { queryByText } = renderScreen({ postDosePrompt: null });
    expect(queryByText('Two quick questions about how the spot feels — 10 seconds')).toBeNull();
  });
});
