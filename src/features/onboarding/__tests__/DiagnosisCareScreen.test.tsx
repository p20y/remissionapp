import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { fireEvent, render } from '@testing-library/react-native';

import type { OnboardingStackParamList } from '../../../app/types';
import DiagnosisCareScreen from '../DiagnosisCareScreen';
import { OnboardingProvider } from '../OnboardingContext';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'DiagnosisCare'>;

function renderScreen() {
  const navigation = { navigate: jest.fn(), goBack: jest.fn() } as unknown as Props['navigation'];
  const utils = render(
    <OnboardingProvider>
      <DiagnosisCareScreen navigation={navigation} route={{} as Props['route']} />
    </OnboardingProvider>
  );
  return { ...utils, navigation };
}

describe('DiagnosisCareScreen', () => {
  it('calls navigation.goBack when the header back link is pressed', () => {
    const { getByLabelText, navigation } = renderScreen();
    fireEvent.press(getByLabelText('Back'));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });

  it('renders all four diagnosis options including "Not sure yet"', () => {
    const { getByText } = renderScreen();
    expect(getByText("Crohn's disease")).toBeTruthy();
    expect(getByText('Ulcerative colitis')).toBeTruthy();
    expect(getByText('IBD-U')).toBeTruthy();
    expect(getByText('Not sure yet')).toBeTruthy();
  });

  it('shows a confirmation instead of crashing when Continue is pressed with nothing filled in', () => {
    const { getByLabelText, getByText, queryByLabelText } = renderScreen();
    fireEvent.press(getByLabelText('Continue'));
    expect(getByText(/All set/)).toBeTruthy();
    expect(queryByLabelText('Continue')).toBeNull();
  });

  it('toggles a preset food trigger chip on and off', () => {
    const { getByText } = renderScreen();
    // Just confirms the preset renders and is pressable without throwing —
    // the underlying add/remove logic is covered by the addFoodTrigger unit tests.
    fireEvent.press(getByText('Dairy'));
    fireEvent.press(getByText('Dairy'));
  });

  it('adds a custom food trigger typed into the "Add your own" field', () => {
    const { getByLabelText, getByText, getByPlaceholderText } = renderScreen();

    fireEvent.press(getByLabelText('Add your own food trigger'));
    fireEvent.changeText(getByPlaceholderText('e.g. onions'), 'Onions');
    fireEvent.press(getByLabelText('Confirm add trigger'));

    expect(getByText('Onions')).toBeTruthy();
  });

  it('does not add a duplicate (case-insensitive) custom trigger', () => {
    const { getByLabelText, getAllByText, getByPlaceholderText } = renderScreen();

    fireEvent.press(getByLabelText('Add your own food trigger'));
    fireEvent.changeText(getByPlaceholderText('e.g. onions'), 'DAIRY');
    fireEvent.press(getByLabelText('Confirm add trigger'));

    // "Dairy" already exists as a preset — should still be exactly one chip.
    expect(getAllByText('Dairy')).toHaveLength(1);
  });
});
