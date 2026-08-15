import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';

import { CheckInProvider, useCheckIn } from '../../CheckInContext';
import StoolStepScreen from '../StoolStepScreen';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

function DraftProbe() {
  const { draft } = useCheckIn();
  return <Text testID="draft-probe">{JSON.stringify(draft.stool)}</Text>;
}

function renderScreen(date = '2026-08-14') {
  return render(
    <CheckInProvider date={date} isFlare={false} isTeen={false}>
      <StoolStepScreen />
      <DraftProbe />
    </CheckInProvider>
  );
}

function readStool(getByTestId: (id: string) => { props: { children: string } }) {
  return JSON.parse(getByTestId('draft-probe').props.children);
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('StoolStepScreen', () => {
  it('starts with type 4 (Smooth) selected and 0 visits', async () => {
    const { getByTestId, getByLabelText } = renderScreen();
    await waitFor(() => expect(readStool(getByTestId).bristolType).toBe(4));

    expect(readStool(getByTestId).frequencyCount).toBe(0);
    expect(getByLabelText('Smooth, selected')).toBeTruthy();
  });

  it('raising the visit stepper updates frequencyCount and derives the word band', async () => {
    const { getByLabelText, getByTestId } = renderScreen();
    await waitFor(() => expect(readStool(getByTestId).frequencyCount).toBe(0));

    for (let i = 0; i < 4; i++) {
      fireEvent.press(getByLabelText('Increase Visits today'));
    }

    const stool = readStool(getByTestId);
    expect(stool.frequencyCount).toBe(4);
    expect(stool.frequency).toBe('increased');
  });

  it('picking a different Bristol type updates bristolType/observed and the selection ring', async () => {
    const { getByLabelText, getByTestId } = renderScreen();
    await waitFor(() => expect(readStool(getByTestId).bristolType).toBe(4));

    fireEvent.press(getByLabelText('Liquid, not selected'));

    const stool = readStool(getByTestId);
    expect(stool.bristolType).toBe(7);
    expect(stool.observed).toBe(true);
    expect(getByLabelText('Liquid, selected')).toBeTruthy();
    expect(getByLabelText('Smooth, not selected')).toBeTruthy();
  });

  it('"Didn\'t look" clears bristolType and observed but keeps wentToday true', async () => {
    const { getByLabelText, getByTestId } = renderScreen();
    await waitFor(() => expect(readStool(getByTestId).bristolType).toBe(4));

    fireEvent.press(getByLabelText("Didn't look, not selected"));

    const stool = readStool(getByTestId);
    expect(stool.wentToday).toBe(true);
    expect(stool.bristolType).toBeNull();
    expect(stool.observed).toBe(false);
  });

  it('"Didn\'t go" sets wentToday false and resets frequency/blood/urgency/happening', async () => {
    const { getByLabelText, getByTestId } = renderScreen();
    await waitFor(() => expect(readStool(getByTestId).bristolType).toBe(4));

    fireEvent.press(getByLabelText('Blood or mucus present?'));
    fireEvent.press(getByLabelText("Didn't go, not selected"));

    const stool = readStool(getByTestId);
    expect(stool.wentToday).toBe(false);
    expect(stool.bristolType).toBeNull();
    expect(stool.frequencyCount).toBe(0);
    expect(stool.bloodOrMucus).toBe(false);
    expect(stool.urgency).toBe('none');
    expect(stool.happening).toEqual([]);
  });

  it('"Didn\'t go" disables the rest of the step\'s inputs', async () => {
    const { getByLabelText, getByTestId } = renderScreen();
    await waitFor(() => expect(readStool(getByTestId).bristolType).toBe(4));

    fireEvent.press(getByLabelText("Didn't go, not selected"));

    expect(getByLabelText('Blood or mucus present?').props.accessibilityState.disabled).toBe(true);
    expect(getByLabelText('Had to rush to get there?').props.accessibilityState.disabled).toBe(true);
    expect(getByLabelText('Increase Visits today').props.accessibilityState.disabled).toBe(true);
  });

  it('toggles blood/mucus and rush switches', async () => {
    const { getByLabelText, getByTestId } = renderScreen();
    await waitFor(() => expect(readStool(getByTestId).bristolType).toBe(4));

    fireEvent.press(getByLabelText('Blood or mucus present?'));
    expect(readStool(getByTestId).bloodOrMucus).toBe(true);

    fireEvent.press(getByLabelText('Had to rush to get there?'));
    expect(readStool(getByTestId).urgency).toBe('severe');

    fireEvent.press(getByLabelText('Had to rush to get there?'));
    expect(readStool(getByTestId).urgency).toBe('none');
  });

  it('selecting a "what\'s happening" chip adds it to stool.happening', async () => {
    const { getByText, getByTestId } = renderScreen();
    await waitFor(() => expect(readStool(getByTestId).bristolType).toBe(4));

    fireEvent.press(getByText('Belly cramps & stomach pain'));

    expect(readStool(getByTestId).happening).toEqual(['belly_cramps']);
  });
});
