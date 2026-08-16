import { Alert } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';

import type { MealLogRecord } from '../../../data/repos/mealLogRepo';
import { MealLogEntryRow } from '../MealLogEntryRow';

function makeEntry(overrides: Partial<MealLogRecord> = {}): MealLogRecord {
  return {
    id: 'meal-1',
    date: '2026-07-27',
    mealType: 'breakfast',
    freeText: 'Oatmeal with berries',
    matchedTriggers: [],
    portion: 'medium',
    time: { seconds: new Date('2026-07-27T08:10:00').getTime() / 1000, nanoseconds: 0 },
    withWater: false,
    createdAt: { seconds: 1_700_000_000, nanoseconds: 0 },
    updatedAt: { seconds: 1_700_000_000, nanoseconds: 0 },
    ...overrides,
  };
}

describe('MealLogEntryRow', () => {
  it('shows name · type · time · portion', () => {
    const { getByText } = render(<MealLogEntryRow entry={makeEntry()} onDelete={jest.fn()} />);
    expect(getByText('Oatmeal with berries')).toBeTruthy();
    expect(getByText('Breakfast · 8:10 am · Medium')).toBeTruthy();
  });

  it('falls back to the meal type label when freeText is empty', () => {
    const { getByText } = render(<MealLogEntryRow entry={makeEntry({ freeText: '' })} onDelete={jest.fn()} />);
    expect(getByText('Breakfast')).toBeTruthy();
  });

  it('long-press opens a delete confirm, and Delete calls onDelete', () => {
    const onDelete = jest.fn();
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation((_title, _msg, buttons) => {
      buttons?.find((b) => b.text === 'Delete')?.onPress?.();
    });

    const { getByLabelText } = render(<MealLogEntryRow entry={makeEntry()} onDelete={onDelete} />);
    fireEvent(getByLabelText('Oatmeal with berries, Breakfast · 8:10 am · Medium. Long-press to delete.'), 'longPress');

    expect(onDelete).toHaveBeenCalledTimes(1);
    alertSpy.mockRestore();
  });

  it('choosing Cancel in the delete confirm does not call onDelete', () => {
    const onDelete = jest.fn();
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

    const { getByLabelText } = render(<MealLogEntryRow entry={makeEntry()} onDelete={onDelete} />);
    fireEvent(getByLabelText('Oatmeal with berries, Breakfast · 8:10 am · Medium. Long-press to delete.'), 'longPress');

    expect(onDelete).not.toHaveBeenCalled();
    alertSpy.mockRestore();
  });
});
