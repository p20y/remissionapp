import { fireEvent, render } from '@testing-library/react-native';

import type { MedicationRecord } from '../../../data/repos/medicationRepo';
import MedicationsListScreen from '../MedicationsListScreen';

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

describe('MedicationsListScreen', () => {
  it('shows a loading placeholder while loading', () => {
    const { getByLabelText, queryByText } = render(
      <MedicationsListScreen medications={[]} loading onAddMedication={jest.fn()} onEditMedication={jest.fn()} />
    );
    expect(getByLabelText('Loading medications')).toBeTruthy();
    expect(queryByText('No medications yet. Add one to start tracking doses and reminders.')).toBeNull();
  });

  it('shows an empty state when there are no medications', () => {
    const { getByText } = render(
      <MedicationsListScreen medications={[]} loading={false} onAddMedication={jest.fn()} onEditMedication={jest.fn()} />
    );
    expect(getByText('No medications yet. Add one to start tracking doses and reminders.')).toBeTruthy();
  });

  it('always shows "—" for adherence (AC #6, until ST-203)', () => {
    const { getByText } = render(
      <MedicationsListScreen medications={[]} loading={false} onAddMedication={jest.fn()} onEditMedication={jest.fn()} />
    );
    expect(getByText('—')).toBeTruthy();
  });

  it('renders a card per medication and opens it for editing on press', () => {
    const onEditMedication = jest.fn();
    const { getByLabelText } = render(
      <MedicationsListScreen
        medications={[makeMedication()]}
        loading={false}
        onAddMedication={jest.fn()}
        onEditMedication={onEditMedication}
      />
    );

    fireEvent.press(getByLabelText('Humira, Injectable'));
    expect(onEditMedication).toHaveBeenCalledWith('med-1');
  });

  it('"Add medication" calls onAddMedication', () => {
    const onAddMedication = jest.fn();
    const { getByLabelText } = render(
      <MedicationsListScreen medications={[]} loading={false} onAddMedication={onAddMedication} onEditMedication={jest.fn()} />
    );

    fireEvent.press(getByLabelText('Add medication'));
    expect(onAddMedication).toHaveBeenCalledTimes(1);
  });
});
