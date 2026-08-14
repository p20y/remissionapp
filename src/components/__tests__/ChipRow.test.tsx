import { fireEvent, render } from '@testing-library/react-native';
import { useState } from 'react';
import { Text } from 'react-native';

import { ChipRow } from '../Chip';

const OPTIONS = [
  { value: 'bloating', label: 'Bloating' },
  { value: 'gas', label: 'Gas' },
  { value: 'other', label: 'Other' },
] as const;

function MultiHarness({ initial }: { initial: string[] }) {
  const [value, setValue] = useState<string[]>(initial);
  return (
    <ChipRow
      mode="multi"
      options={[...OPTIONS]}
      value={value}
      onChange={setValue}
      otherValue="other"
      otherInput={<Text>other-input</Text>}
    />
  );
}

describe('ChipRow', () => {
  it('multi-select toggles membership: pressing an unselected chip adds it', () => {
    const onChange = jest.fn();
    const { getByText } = render(
      <ChipRow mode="multi" options={[...OPTIONS]} value={['bloating']} onChange={onChange} />
    );

    fireEvent.press(getByText('Gas'));

    expect(onChange).toHaveBeenCalledWith(['bloating', 'gas']);
  });

  it('multi-select toggles membership: pressing an already-selected chip removes it', () => {
    const onChange = jest.fn();
    const { getByText } = render(
      <ChipRow mode="multi" options={[...OPTIONS]} value={['bloating', 'gas']} onChange={onChange} />
    );

    fireEvent.press(getByText('Bloating'));

    expect(onChange).toHaveBeenCalledWith(['gas']);
  });

  it('single-select replaces the previous selection', () => {
    const onChange = jest.fn();
    const { getByText } = render(
      <ChipRow
        mode="single"
        options={[...OPTIONS]}
        value="bloating"
        onChange={onChange}
      />
    );

    fireEvent.press(getByText('Gas'));

    expect(onChange).toHaveBeenCalledWith('gas');
  });

  it('single-select deselects when the selected chip is pressed again', () => {
    const onChange = jest.fn();
    const { getByText } = render(
      <ChipRow mode="single" options={[...OPTIONS]} value="bloating" onChange={onChange} />
    );

    fireEvent.press(getByText('Bloating'));

    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('reveals otherInput only once the otherValue chip is selected, and hides it again on deselect', () => {
    const { getByText, queryByText } = render(<MultiHarness initial={[]} />);

    expect(queryByText('other-input')).toBeNull();

    fireEvent.press(getByText('Other'));
    expect(getByText('other-input')).toBeTruthy();

    fireEvent.press(getByText('Other'));
    expect(queryByText('other-input')).toBeNull();
  });
});
