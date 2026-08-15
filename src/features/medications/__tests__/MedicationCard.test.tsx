import { render } from '@testing-library/react-native';

import type { MedicationRecord } from '../../../data/repos/medicationRepo';
import { MedicationCard } from '../MedicationCard';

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
});
