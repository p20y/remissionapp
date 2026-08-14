import { fireEvent, render } from '@testing-library/react-native';

import { Seg } from '../Seg';

const OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'ok', label: 'OK' },
  { value: 'good', label: 'Good' },
] as const;

describe('Seg', () => {
  it('fires onChange with the typed value when a different option is pressed', () => {
    const onChange = jest.fn();
    const { getByText } = render(<Seg options={[...OPTIONS]} value="low" onChange={onChange} />);

    fireEvent.press(getByText('Good'));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('good');
  });

  it('still fires onChange when the currently-selected option is pressed again', () => {
    const onChange = jest.fn();
    const { getByText } = render(<Seg options={[...OPTIONS]} value="ok" onChange={onChange} />);

    fireEvent.press(getByText('OK'));

    expect(onChange).toHaveBeenCalledWith('ok');
  });

  it('does not fire onChange when disabled', () => {
    const onChange = jest.fn();
    const { getByText } = render(<Seg options={[...OPTIONS]} value="low" onChange={onChange} disabled />);

    fireEvent.press(getByText('Good'));

    expect(onChange).not.toHaveBeenCalled();
  });
});
