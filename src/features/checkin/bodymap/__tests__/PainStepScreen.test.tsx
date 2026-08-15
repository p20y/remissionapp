import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';

import { CheckInProvider, useCheckIn } from '../../CheckInContext';
import PainStepScreen from '../PainStepScreen';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Surfaces the live draft next to the screen so assertions can check
// underlying state, not just what's on screen (e.g. bodyMap.otherText,
// which isn't rendered back out anywhere once typed).
function DraftProbe() {
  const { draft } = useCheckIn();
  return (
    <Text testID="draft-probe">
      {JSON.stringify({
        pain: draft.pain,
        fatigue: draft.fatigue,
        zones: draft.bodyMap.zones,
        otherText: draft.bodyMap.otherText,
        descriptors: draft.descriptors,
      })}
    </Text>
  );
}

function renderScreen(date = '2026-08-14') {
  return render(
    <CheckInProvider date={date} isFlare={false} isTeen={false}>
      <PainStepScreen />
      <DraftProbe />
    </CheckInProvider>
  );
}

function readProbe(getByTestId: (id: string) => { props: { children: string } }) {
  return JSON.parse(getByTestId('draft-probe').props.children);
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('PainStepScreen', () => {
  it('starts with pain and fatigue both at 0, nothing selected', async () => {
    const { getByTestId } = renderScreen();
    await waitFor(() => expect(readProbe(getByTestId).pain).toBe(0));

    const draft = readProbe(getByTestId);
    expect(draft.pain).toBe(0);
    expect(draft.fatigue).toBe(0);
    expect(draft.zones).toEqual([]);
  });

  it('raising the Pain level slider via its accessibility action updates draft.pain', async () => {
    const { getByLabelText, getByTestId } = renderScreen();
    await waitFor(() => expect(readProbe(getByTestId).pain).toBe(0));

    fireEvent(getByLabelText('Pain level'), 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    fireEvent(getByLabelText('Pain level'), 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });

    expect(readProbe(getByTestId).pain).toBe(2);
    expect(readProbe(getByTestId).fatigue).toBe(0); // Fatigue is untouched
  });

  it('tapping a body zone adds it to draft.bodyMap.zones, tapping again removes it', async () => {
    const { getByLabelText, getByTestId } = renderScreen();
    await waitFor(() => expect(readProbe(getByTestId).zones).toEqual([]));

    fireEvent.press(getByLabelText('Left, not selected'));
    expect(readProbe(getByTestId).zones).toEqual(['left']);

    fireEvent.press(getByLabelText('Left, selected'));
    expect(readProbe(getByTestId).zones).toEqual([]);
  });

  it('"My whole belly" selects all five zones without touching "Somewhere else"', async () => {
    const { getByText, getByTestId } = renderScreen();
    await waitFor(() => expect(readProbe(getByTestId).zones).toEqual([]));

    fireEvent.press(getByText('Somewhere else'));
    fireEvent.press(getByText('My whole belly'));

    const { zones } = readProbe(getByTestId);
    expect(zones).toEqual(expect.arrayContaining(['upperBelly', 'left', 'middle', 'right', 'lowerBelly', 'other']));
    expect(zones).toHaveLength(6);
  });

  it('"Somewhere else" reveals a text field that writes bodyMap.otherText, and clears it when deselected', async () => {
    const { getByText, getByPlaceholderText, getByTestId, queryByPlaceholderText } = renderScreen();
    await waitFor(() => expect(readProbe(getByTestId).zones).toEqual([]));

    fireEvent.press(getByText('Somewhere else'));
    fireEvent.changeText(getByPlaceholderText('Where else?'), 'My back');
    expect(readProbe(getByTestId).otherText).toBe('My back');

    fireEvent.press(getByText('Somewhere else'));
    expect(queryByPlaceholderText('Where else?')).toBeNull();
    expect(readProbe(getByTestId).otherText).toBeUndefined();
  });

  it('selecting a descriptor chip adds it to draft.descriptors', async () => {
    const { getByText, getByTestId } = renderScreen();
    await waitFor(() => expect(readProbe(getByTestId).descriptors).toEqual([]));

    fireEvent.press(getByText('Cramping'));

    expect(readProbe(getByTestId).descriptors).toEqual(['cramping']);
  });
});
