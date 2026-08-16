import { fireEvent, render } from '@testing-library/react-native';

import { MealTimeField, formatClockTime } from '../MealTimeField';

describe('formatClockTime', () => {
  it('formats morning and afternoon/midnight/noon correctly', () => {
    expect(formatClockTime(new Date('2026-08-15T09:20:00'))).toBe('9:20 am');
    expect(formatClockTime(new Date('2026-08-15T00:00:00'))).toBe('12:00 am');
    expect(formatClockTime(new Date('2026-08-15T12:00:00'))).toBe('12:00 pm');
    expect(formatClockTime(new Date('2026-08-15T20:05:00'))).toBe('8:05 pm');
  });
});

describe('MealTimeField', () => {
  it('shows the formatted time and opens the picker on tap', () => {
    const { getByLabelText, queryByLabelText } = render(
      <MealTimeField value={new Date('2026-08-15T09:20:00')} onChange={jest.fn()} />
    );
    expect(getByLabelText('Time, 9:20 am. Tap to change.')).toBeTruthy();

    fireEvent.press(getByLabelText('Time, 9:20 am. Tap to change.'));

    expect(queryByLabelText('Time, 9:20 am. Tap to change.')).toBeNull();
    expect(getByLabelText('Confirm time')).toBeTruthy();
  });

  it('confirming the picker calls onChange with the new hour/minute/meridiem, same calendar day', () => {
    const onChange = jest.fn();
    const { getByLabelText } = render(
      <MealTimeField value={new Date('2026-08-15T09:20:00')} onChange={onChange} />
    );

    fireEvent.press(getByLabelText('Time, 9:20 am. Tap to change.'));
    fireEvent.press(getByLabelText('Increase Hour')); // 9 -> 10
    fireEvent.press(getByLabelText('PM'));
    fireEvent.press(getByLabelText('Confirm time'));

    expect(onChange).toHaveBeenCalledTimes(1);
    const result: Date = onChange.mock.calls[0][0];
    expect(result.getHours()).toBe(22); // 10 PM
    expect(result.getMinutes()).toBe(20);
    expect(result.getFullYear()).toBe(2026);
    expect(result.getMonth()).toBe(7);
    expect(result.getDate()).toBe(15);
  });

  it('cancelling the picker discards changes and does not call onChange', () => {
    const onChange = jest.fn();
    const { getByLabelText, queryByLabelText } = render(
      <MealTimeField value={new Date('2026-08-15T09:20:00')} onChange={onChange} />
    );

    fireEvent.press(getByLabelText('Time, 9:20 am. Tap to change.'));
    fireEvent.press(getByLabelText('Increase Hour'));
    fireEvent.press(getByLabelText('Cancel time change'));

    expect(onChange).not.toHaveBeenCalled();
    expect(queryByLabelText('Time, 9:20 am. Tap to change.')).toBeTruthy();
  });
});
