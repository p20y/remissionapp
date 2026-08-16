import { Alert } from 'react-native';
import { fireEvent, render, waitFor } from '@testing-library/react-native';

import { mealLogRepo } from '../../../data/repos/mealLogRepo';
import MealLogScreen from '../MealLogScreen';

jest.mock('../../../data/repos/mealLogRepo', () => ({
  mealLogRepo: {
    listByDateRange: jest.fn(),
    create: jest.fn(),
    delete: jest.fn(),
  },
}));

const mockListByDateRange = mealLogRepo.listByDateRange as jest.Mock;
const mockCreate = mealLogRepo.create as jest.Mock;
const mockDelete = mealLogRepo.delete as jest.Mock;

const existingEntry = {
  id: 'meal-1',
  date: '2026-08-14',
  mealType: 'dinner' as const,
  freeText: 'Grilled chicken',
  matchedTriggers: [],
  portion: 'large' as const,
  time: { seconds: new Date('2026-08-14T19:00:00').getTime() / 1000, nanoseconds: 0 },
  withWater: false,
  createdAt: { seconds: 1_700_000_000, nanoseconds: 0 },
  updatedAt: { seconds: 1_700_000_000, nanoseconds: 0 },
};

beforeEach(() => {
  jest.useFakeTimers({ advanceTimers: true });
  jest.setSystemTime(new Date('2026-08-15T09:00:00'));

  mockListByDateRange.mockReset().mockResolvedValue([existingEntry]);
  mockCreate.mockReset().mockResolvedValue('new-meal-id');
  mockDelete.mockReset().mockResolvedValue(undefined);
});

afterEach(() => {
  jest.useRealTimers();
});

function renderScreen() {
  const onBack = jest.fn();
  const utils = render(<MealLogScreen onBack={onBack} />);
  return { ...utils, onBack };
}

describe('MealLogScreen', () => {
  it('loads the last 7 days on mount and renders the existing entry', async () => {
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('Grilled chicken')).toBeTruthy());
    expect(mockListByDateRange).toHaveBeenCalledWith('2026-08-09', '2026-08-15');
  });

  it('Back calls onBack', () => {
    const { getByLabelText, onBack } = renderScreen();
    fireEvent.press(getByLabelText('Back'));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('Save without "What did you eat?" shows a validation error and does not create', async () => {
    const { getByLabelText, getByText } = renderScreen();
    await waitFor(() => expect(getByText('Grilled chicken')).toBeTruthy());

    fireEvent.press(getByLabelText('Save meal'));

    expect(getByText('Tell us what you ate.')).toBeTruthy();
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('saving a valid meal creates it, adds it to the list without a reload, and resets the form', async () => {
    const { getByLabelText, getByText, queryByText } = renderScreen();
    await waitFor(() => expect(getByText('Grilled chicken')).toBeTruthy());

    fireEvent.changeText(getByLabelText('What did you eat?'), 'Greek yogurt');
    fireEvent.press(getByLabelText('Save meal'));

    await waitFor(() => expect(mockCreate).toHaveBeenCalledTimes(1));
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({ date: '2026-08-15', freeText: 'Greek yogurt', mealType: 'breakfast', portion: 'medium' })
    );
    await waitFor(() => expect(getByText('Greek yogurt')).toBeTruthy());
    // Only the one initial fetch — saving must not refetch (AC #4).
    expect(mockListByDateRange).toHaveBeenCalledTimes(1);
    // Form reset: the just-typed text is gone from the input.
    expect(getByLabelText('What did you eat?').props.value).toBe('');
    expect(queryByText('Tell us what you ate.')).toBeNull();
  });

  it('Cancel when untouched does not show a confirm', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const { getByLabelText, getByText } = renderScreen();
    await waitFor(() => expect(getByText('Grilled chicken')).toBeTruthy());

    fireEvent.press(getByLabelText('Cancel'));

    expect(alertSpy).not.toHaveBeenCalled();
    alertSpy.mockRestore();
  });

  it('Cancel when dirty confirms, and Discard clears the form', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation((_title, _msg, buttons) => {
      buttons?.find((b) => b.text === 'Discard')?.onPress?.();
    });
    const { getByLabelText, getByText } = renderScreen();
    await waitFor(() => expect(getByText('Grilled chicken')).toBeTruthy());

    fireEvent.changeText(getByLabelText('What did you eat?'), 'Half a sandwich');
    fireEvent.press(getByLabelText('Cancel'));

    expect(alertSpy).toHaveBeenCalledTimes(1);
    expect(getByLabelText('What did you eat?').props.value).toBe('');
    alertSpy.mockRestore();
  });

  it('Cancel when dirty, choosing Keep editing, preserves the typed text', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const { getByLabelText, getByText } = renderScreen();
    await waitFor(() => expect(getByText('Grilled chicken')).toBeTruthy());

    fireEvent.changeText(getByLabelText('What did you eat?'), 'Half a sandwich');
    fireEvent.press(getByLabelText('Cancel'));

    expect(getByLabelText('What did you eat?').props.value).toBe('Half a sandwich');
    alertSpy.mockRestore();
  });

  it('deleting an entry removes it from the list', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation((_title, _msg, buttons) => {
      buttons?.find((b) => b.text === 'Delete')?.onPress?.();
    });
    const { getByLabelText, getByText, queryByText } = renderScreen();
    await waitFor(() => expect(getByText('Grilled chicken')).toBeTruthy());

    fireEvent(
      getByLabelText('Grilled chicken, Dinner · 7:00 pm · Large. Long-press to delete.'),
      'longPress'
    );

    await waitFor(() => expect(mockDelete).toHaveBeenCalledWith('meal-1'));
    await waitFor(() => expect(queryByText('Grilled chicken')).toBeNull());
    alertSpy.mockRestore();
  });

  it('"Show earlier" widens the range to 14 days', async () => {
    const { getByLabelText, getByText } = renderScreen();
    await waitFor(() => expect(getByText('Grilled chicken')).toBeTruthy());

    fireEvent.press(getByLabelText('Show earlier'));

    await waitFor(() => expect(mockListByDateRange).toHaveBeenCalledWith('2026-08-02', '2026-08-15'));
  });
});
