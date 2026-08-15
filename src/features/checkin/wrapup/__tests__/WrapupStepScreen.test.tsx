import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';

import { CheckInProvider, useCheckIn } from '../../CheckInContext';
import WrapupStepScreen from '../WrapupStepScreen';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

function Probe() {
  const { draft } = useCheckIn();
  return (
    <Text testID="draft-probe">
      {JSON.stringify({
        mood: draft.mood ?? null,
        waterGlasses: draft.waterGlasses,
        foodNote: draft.foodNote ?? null,
        weight: draft.weight ?? null,
        weightUnit: draft.weightUnit ?? null,
      })}
    </Text>
  );
}

function renderScreen() {
  return render(
    <CheckInProvider date="2026-08-14" isFlare={false} isTeen={false}>
      <WrapupStepScreen />
      <Probe />
    </CheckInProvider>
  );
}

function readProbe(getByTestId: (id: string) => { props: { children: string } }) {
  return JSON.parse(getByTestId('draft-probe').props.children);
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('WrapupStepScreen', () => {
  it('records an optional mood tap', async () => {
    const { getByLabelText, getByTestId } = renderScreen();
    await waitFor(() => expect(getByLabelText('Great')).toBeTruthy());
    fireEvent.press(getByLabelText('Okay'));
    expect(readProbe(getByTestId).mood).toBe('okay');
  });

  it('steps water glasses', async () => {
    const { getByLabelText, getByTestId } = renderScreen();
    await waitFor(() => expect(getByLabelText('Increase Water glasses')).toBeTruthy());
    fireEvent.press(getByLabelText('Increase Water glasses'));
    expect(readProbe(getByTestId).waterGlasses).toBe(1);
  });
});
