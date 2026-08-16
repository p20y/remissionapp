import { Alert } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';

import type { DoseRecord, MedicationRecord } from '../../../data/repos/medicationRepo';
import { MedicationCard } from '../MedicationCard';

function makeDose(overrides: Partial<DoseRecord> = {}): DoseRecord {
  return {
    id: '2026-08-15_08:00',
    scheduledFor: { seconds: new Date('2026-08-15T08:00:00').getTime() / 1000, nanoseconds: 0 },
    createdAt: { seconds: 1_700_000_000, nanoseconds: 0 },
    updatedAt: { seconds: 1_700_000_000, nanoseconds: 0 },
    ...overrides,
  };
}

function makeMedication(overrides: Partial<MedicationRecord> = {}): MedicationRecord {
  return {
    id: 'med-1',
    name: 'Mesalamine',
    type: 'pill',
    dose: '1.2 g',
    schedule: { frequency: 'daily', times: ['08:00', '20:00'] },
    reminderEnabled: false,
    createdAt: { seconds: 1_700_000_000, nanoseconds: 0 },
    updatedAt: { seconds: 1_700_000_000, nanoseconds: 0 },
    ...overrides,
  };
}

beforeEach(() => {
  jest.useFakeTimers({ advanceTimers: true });
  jest.setSystemTime(new Date('2026-08-15T09:00:00'));
});

afterEach(() => {
  jest.useRealTimers();
});

describe('MedicationCard', () => {
  it('shows name, dose, type, and the next scheduled dose time', () => {
    const { getByText } = render(
      <MedicationCard medication={makeMedication()} onPress={jest.fn()} />
    );
    expect(getByText('Mesalamine · 1.2 g')).toBeTruthy();
    expect(getByText('Pill')).toBeTruthy();
    expect(getByText('8:00 pm')).toBeTruthy(); // 09:00 has passed 08:00 today, so the next upcoming time is 20:00
  });

  it('shows the next rotation site for injectable medications', () => {
    const injectable = makeMedication({
      type: 'injectable',
      dose: '40 mg',
      schedule: { frequency: 'every_n_days', times: ['18:00'], everyNDays: 14 },
      nextSite: 'right_thigh',
    });
    const { getByText } = render(<MedicationCard medication={injectable} onPress={jest.fn()} />);
    expect(getByText('Right thigh')).toBeTruthy();
  });

  it('does not show a site line for non-injectable medications', () => {
    const { queryByText } = render(<MedicationCard medication={makeMedication()} onPress={jest.fn()} />);
    expect(queryByText(/Next site/)).toBeNull();
  });

  it('renders an untaken dose as "Morning · 8:00 am" with an "I took it" button', () => {
    const { getByText, getByLabelText } = render(
      <MedicationCard medication={makeMedication()} doses={[makeDose()]} onPress={jest.fn()} />
    );
    expect(getByText('Morning · 8:00 am')).toBeTruthy();
    expect(getByLabelText("I took morning's dose")).toBeTruthy();
  });

  it('renders a taken dose as "Morning ✓"', () => {
    const taken = makeDose({ takenAt: { seconds: 1_755_000_000, nanoseconds: 0 } });
    const { getByText, queryByLabelText } = render(
      <MedicationCard medication={makeMedication()} doses={[taken]} onPress={jest.fn()} />
    );
    expect(getByText('Morning ✓')).toBeTruthy();
    expect(queryByLabelText("I took morning's dose")).toBeNull();
  });

  it('pressing "I took it" calls onMarkDoseTaken with the dose id', () => {
    const onMarkDoseTaken = jest.fn();
    const { getByLabelText } = render(
      <MedicationCard medication={makeMedication()} doses={[makeDose()]} onPress={jest.fn()} onMarkDoseTaken={onMarkDoseTaken} />
    );

    fireEvent.press(getByLabelText("I took morning's dose"));
    expect(onMarkDoseTaken).toHaveBeenCalledWith('2026-08-15_08:00');
  });

  it('tapping the card body (not a dose row) still calls onPress', () => {
    const onPress = jest.fn();
    const { getByLabelText } = render(
      <MedicationCard medication={makeMedication()} doses={[makeDose()]} onPress={onPress} />
    );

    fireEvent.press(getByLabelText('Mesalamine, Pill'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('forwards "Edit log" through to onEditPostDoseLog with the dose id', () => {
    const taken = makeDose({ takenAt: { seconds: 1_755_000_000, nanoseconds: 0 }, postDoseLogId: 'log-1' });
    const onEditPostDoseLog = jest.fn();
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation((_title, _msg, buttons) => {
      buttons?.find((b) => b.text === 'Edit log')?.onPress?.();
    });

    const { getByLabelText } = render(
      <MedicationCard
        medication={makeMedication()}
        doses={[taken]}
        onPress={jest.fn()}
        onEditPostDoseLog={onEditPostDoseLog}
      />
    );
    fireEvent(getByLabelText('Morning, taken. Long-press to undo.'), 'longPress');

    expect(onEditPostDoseLog).toHaveBeenCalledWith('2026-08-15_08:00');
    alertSpy.mockRestore();
  });
});
