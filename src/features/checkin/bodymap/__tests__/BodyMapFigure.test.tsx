import { fireEvent, render } from '@testing-library/react-native';

import { BodyMapFigure } from '../BodyMapFigure';

describe('BodyMapFigure', () => {
  it('renders all five zones, unselected by default, each with a "not selected" accessibility label', () => {
    const { getByLabelText } = render(<BodyMapFigure selectedZones={[]} onToggleZone={jest.fn()} />);

    expect(getByLabelText('Upper belly, not selected')).toBeTruthy();
    expect(getByLabelText('Left, not selected')).toBeTruthy();
    expect(getByLabelText('Middle, not selected')).toBeTruthy();
    expect(getByLabelText('Right, not selected')).toBeTruthy();
    expect(getByLabelText('Lower belly, not selected')).toBeTruthy();
  });

  it('reflects selected zones in their accessibility label', () => {
    const { getByLabelText } = render(
      <BodyMapFigure selectedZones={['left', 'lowerBelly']} onToggleZone={jest.fn()} />
    );

    expect(getByLabelText('Left, selected')).toBeTruthy();
    expect(getByLabelText('Lower belly, selected')).toBeTruthy();
    expect(getByLabelText('Right, not selected')).toBeTruthy();
  });

  it('calls onToggleZone with the pressed zone id', () => {
    const onToggleZone = jest.fn();
    const { getByLabelText } = render(<BodyMapFigure selectedZones={[]} onToggleZone={onToggleZone} />);

    fireEvent.press(getByLabelText('Upper belly, not selected'));

    expect(onToggleZone).toHaveBeenCalledWith('upperBelly');
  });
});
