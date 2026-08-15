import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';

import { CheckInProvider, useCheckIn } from '../../CheckInContext';
import SymptomsStepScreen from '../SymptomsStepScreen';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

function DraftProbe() {
  const { draft } = useCheckIn();
  return <Text testID="draft-probe">{JSON.stringify(draft.symptoms)}</Text>;
}

function renderScreen(date = '2026-08-14') {
  return render(
    <CheckInProvider date={date} isFlare={false} isTeen={false}>
      <SymptomsStepScreen />
      <DraftProbe />
    </CheckInProvider>
  );
}

function readSymptoms(getByTestId: (id: string) => { props: { children: string } }) {
  return JSON.parse(getByTestId('draft-probe').props.children);
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('SymptomsStepScreen', () => {
  it('starts with everything off and appetite OK', async () => {
    const { getByTestId } = renderScreen();
    await waitFor(() => expect(readSymptoms(getByTestId).appetite).toBe('ok'));

    const symptoms = readSymptoms(getByTestId);
    expect(symptoms.fever).toBe(false);
    expect(symptoms.nausea).toBe(false);
    expect(symptoms.medsTaken).toBe(false);
    expect(symptoms.chips).toEqual([]);
  });

  it('toggles fever, nausea, and medsTaken independently', async () => {
    const { getByLabelText, getByTestId } = renderScreen();
    await waitFor(() => expect(readSymptoms(getByTestId).appetite).toBe('ok'));

    fireEvent.press(getByLabelText('Fever?'));
    fireEvent.press(getByLabelText('Medication taken today?'));

    const symptoms = readSymptoms(getByTestId);
    expect(symptoms.fever).toBe(true);
    expect(symptoms.medsTaken).toBe(true);
    expect(symptoms.nausea).toBe(false);
  });

  it('changes appetite via the Seg control', async () => {
    const { getByLabelText, getByTestId } = renderScreen();
    await waitFor(() => expect(readSymptoms(getByTestId).appetite).toBe('ok'));

    fireEvent.press(getByLabelText('Low'));

    expect(readSymptoms(getByTestId).appetite).toBe('low');
  });

  it('selecting a symptom chip adds its stable snake_case value', async () => {
    const { getByText, getByTestId } = renderScreen();
    await waitFor(() => expect(readSymptoms(getByTestId).appetite).toBe('ok'));

    fireEvent.press(getByText('Joint pain or swelling'));

    expect(readSymptoms(getByTestId).chips).toEqual(['joint_pain_swelling']);
  });

  it('selecting "Other" reveals a text field that writes otherText, and clears it when deselected', async () => {
    const { getByText, getByPlaceholderText, getByTestId, queryByPlaceholderText } = renderScreen();
    await waitFor(() => expect(readSymptoms(getByTestId).appetite).toBe('ok'));

    fireEvent.press(getByText('Other'));
    fireEvent.changeText(getByPlaceholderText('Tell us more'), 'Dizzy spells');
    expect(readSymptoms(getByTestId).otherText).toBe('Dizzy spells');

    fireEvent.press(getByText('Other'));
    expect(queryByPlaceholderText('Tell us more')).toBeNull();
    expect(readSymptoms(getByTestId).otherText).toBeUndefined();
  });
});
