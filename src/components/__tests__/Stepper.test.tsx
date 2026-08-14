import { fireEvent, render } from '@testing-library/react-native';

import { Stepper } from '../Stepper';

describe('Stepper', () => {
  it('increments within range', () => {
    const onChange = jest.fn();
    const { getByLabelText } = render(<Stepper label="Water" value={3} onChange={onChange} min={0} max={8} />);

    fireEvent.press(getByLabelText('Increase Water'));

    expect(onChange).toHaveBeenCalledWith(4);
  });

  it('decrements within range', () => {
    const onChange = jest.fn();
    const { getByLabelText } = render(<Stepper label="Water" value={3} onChange={onChange} min={0} max={8} />);

    fireEvent.press(getByLabelText('Decrease Water'));

    expect(onChange).toHaveBeenCalledWith(2);
  });

  it('never calls onChange with a value below min', () => {
    const onChange = jest.fn();
    const { getByLabelText } = render(<Stepper label="Water" value={0} onChange={onChange} min={0} max={8} />);

    fireEvent.press(getByLabelText('Decrease Water'));

    // The button is disabled at the boundary, so onChange should not fire at all;
    // if it does fire for any reason, it must never report a value below min.
    if (onChange.mock.calls.length > 0) {
      expect(onChange).toHaveBeenCalledWith(0);
    }
  });

  it('never calls onChange with a value above max', () => {
    const onChange = jest.fn();
    const { getByLabelText } = render(<Stepper label="Water" value={8} onChange={onChange} min={0} max={8} />);

    fireEvent.press(getByLabelText('Increase Water'));

    if (onChange.mock.calls.length > 0) {
      expect(onChange).toHaveBeenCalledWith(8);
    }
  });

  it('respects a custom step', () => {
    const onChange = jest.fn();
    const { getByLabelText } = render(
      <Stepper label="Classes" value={2} onChange={onChange} min={0} max={6} step={2} />
    );

    fireEvent.press(getByLabelText('Increase Classes'));

    expect(onChange).toHaveBeenCalledWith(4);
  });
});
