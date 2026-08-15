import { fireEvent, render } from '@testing-library/react-native';

import { ScheduleBuilder } from '../ScheduleBuilder';

function renderBuilder(props: Partial<React.ComponentProps<typeof ScheduleBuilder>> = {}) {
  const onChangeFrequency = jest.fn();
  const onChangeEveryNDays = jest.fn();
  const onChangeTimes = jest.fn();
  const utils = render(
    <ScheduleBuilder
      frequency="daily"
      everyNDays={2}
      times={[]}
      onChangeFrequency={onChangeFrequency}
      onChangeEveryNDays={onChangeEveryNDays}
      onChangeTimes={onChangeTimes}
      {...props}
    />
  );
  return { ...utils, onChangeFrequency, onChangeEveryNDays, onChangeTimes };
}

describe('ScheduleBuilder', () => {
  it('renders Daily/Every N days/Weekly frequency options', () => {
    const { getByLabelText } = renderBuilder();
    expect(getByLabelText('Daily')).toBeTruthy();
    expect(getByLabelText('Every N days')).toBeTruthy();
    expect(getByLabelText('Weekly')).toBeTruthy();
  });

  it('only shows the "every N days" stepper for that frequency', () => {
    const { queryByLabelText, rerender } = renderBuilder({ frequency: 'daily' });
    expect(queryByLabelText('Days between doses')).toBeNull();

    rerender(
      <ScheduleBuilder
        frequency="every_n_days"
        everyNDays={14}
        times={[]}
        onChangeFrequency={jest.fn()}
        onChangeEveryNDays={jest.fn()}
        onChangeTimes={jest.fn()}
      />
    );
    expect(queryByLabelText('Days between doses')).toBeTruthy();
  });

  it('changing frequency calls onChangeFrequency', () => {
    const { getByLabelText, onChangeFrequency } = renderBuilder();
    fireEvent.press(getByLabelText('Weekly'));
    expect(onChangeFrequency).toHaveBeenCalledWith('weekly');
  });

  it('lists existing times formatted, with a remove control for each', () => {
    const { getByText, getByLabelText } = renderBuilder({ times: ['08:00', '20:00'] });
    expect(getByText('8:00 am')).toBeTruthy();
    expect(getByText('8:00 pm')).toBeTruthy();
    expect(getByLabelText('Remove 8:00 am')).toBeTruthy();
  });

  it('removing a time calls onChangeTimes without it', () => {
    const { getByLabelText, onChangeTimes } = renderBuilder({ times: ['08:00', '20:00'] });
    fireEvent.press(getByLabelText('Remove 8:00 am'));
    expect(onChangeTimes).toHaveBeenCalledWith(['20:00']);
  });

  it('adding a time via the picker defaults to 8:00 AM and calls onChangeTimes', () => {
    const { getByLabelText, onChangeTimes } = renderBuilder({ times: [] });
    fireEvent.press(getByLabelText('Add time'));
    fireEvent.press(getByLabelText('Confirm time'));
    expect(onChangeTimes).toHaveBeenCalledWith(['08:00']);
  });

  it('cancelling the picker adds nothing', () => {
    const { getByLabelText, queryByLabelText, onChangeTimes } = renderBuilder({ times: [] });
    fireEvent.press(getByLabelText('Add time'));
    fireEvent.press(getByLabelText('Cancel adding time'));
    expect(onChangeTimes).not.toHaveBeenCalled();
    expect(queryByLabelText('Confirm time')).toBeNull();
  });

  it('shows the times validation error when given one', () => {
    const { getByText } = renderBuilder({ timesError: 'Add at least one time.' });
    expect(getByText('Add at least one time.')).toBeTruthy();
  });
});
