import { fireEvent, render } from '@testing-library/react-native';

import type { MealLogRecord } from '../../../data/repos/mealLogRepo';
import { MealLogList } from '../MealLogList';

function makeEntry(overrides: Partial<MealLogRecord> = {}): MealLogRecord {
  return {
    id: 'meal-1',
    date: '2026-07-27',
    mealType: 'breakfast',
    freeText: 'Oatmeal',
    matchedTriggers: [],
    portion: 'medium',
    time: { seconds: new Date('2026-07-27T08:10:00').getTime() / 1000, nanoseconds: 0 },
    withWater: false,
    createdAt: { seconds: 1_700_000_000, nanoseconds: 0 },
    updatedAt: { seconds: 1_700_000_000, nanoseconds: 0 },
    ...overrides,
  };
}

describe('MealLogList', () => {
  it('shows an empty state when there are no entries', () => {
    const { getByText } = render(
      <MealLogList entries={[]} onDelete={jest.fn()} onShowEarlier={jest.fn()} loadingEarlier={false} />
    );
    expect(getByText('Nothing logged in this range yet.')).toBeTruthy();
  });

  it('renders a day heading and its entries', () => {
    const { getByText } = render(
      <MealLogList entries={[makeEntry()]} onDelete={jest.fn()} onShowEarlier={jest.fn()} loadingEarlier={false} />
    );
    expect(getByText('Monday, Jul 27')).toBeTruthy();
    expect(getByText('Oatmeal')).toBeTruthy();
  });

  it('"Show earlier" calls onShowEarlier', () => {
    const onShowEarlier = jest.fn();
    const { getByLabelText } = render(
      <MealLogList entries={[makeEntry()]} onDelete={jest.fn()} onShowEarlier={onShowEarlier} loadingEarlier={false} />
    );
    fireEvent.press(getByLabelText('Show earlier'));
    expect(onShowEarlier).toHaveBeenCalledTimes(1);
  });

  it('shows "Loading…" and disables Show earlier while loadingEarlier', () => {
    const { getByText, getByLabelText } = render(
      <MealLogList entries={[makeEntry()]} onDelete={jest.fn()} onShowEarlier={jest.fn()} loadingEarlier />
    );
    expect(getByText('Loading…')).toBeTruthy();
    expect(getByLabelText('Show earlier').props.accessibilityState.disabled).toBe(true);
  });
});
