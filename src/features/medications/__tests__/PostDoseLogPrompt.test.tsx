import { fireEvent, render } from '@testing-library/react-native';

import { PostDoseLogPrompt } from '../PostDoseLogPrompt';

describe('PostDoseLogPrompt', () => {
  it('shows the fixed 10-second copy and wires Open/Skip', () => {
    const onOpen = jest.fn();
    const onSkip = jest.fn();
    const { getByText, getByLabelText } = render(<PostDoseLogPrompt onOpen={onOpen} onSkip={onSkip} />);

    expect(getByText('Two quick questions about how the spot feels — 10 seconds')).toBeTruthy();

    fireEvent.press(getByLabelText('Open'));
    expect(onOpen).toHaveBeenCalledTimes(1);

    fireEvent.press(getByLabelText('Skip'));
    expect(onSkip).toHaveBeenCalledTimes(1);
  });
});
