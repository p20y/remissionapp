import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { fireEvent, render } from '@testing-library/react-native';

import type { OnboardingStackParamList } from '../../../app/types';
import AboutYouScreen from '../AboutYouScreen';
import { DEFAULT_AGE, OnboardingProvider } from '../OnboardingContext';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'AboutYou'>;

function renderScreen() {
  const navigation = { navigate: jest.fn() } as unknown as Props['navigation'];
  const utils = render(
    <OnboardingProvider>
      <AboutYouScreen navigation={navigation} route={{} as Props['route']} />
    </OnboardingProvider>
  );
  return { ...utils, navigation };
}

describe('AboutYouScreen', () => {
  it('hides the cycle-tracking and teen cards by default', () => {
    const { queryByText } = renderScreen();

    expect(queryByText('Track menstrual cycle')).toBeNull();
    expect(queryByText("Since you're a teen")).toBeNull();
  });

  it('reveals the cycle-tracking card when Female is selected, and hides it again when deselected', () => {
    const { getByText, queryByText } = renderScreen();

    fireEvent.press(getByText('Female'));
    expect(getByText('Track menstrual cycle')).toBeTruthy();

    fireEvent.press(getByText('Female')); // single-select: pressing it again deselects
    expect(queryByText('Track menstrual cycle')).toBeNull();
  });

  it('reveals the teen card once age is brought into 11-18, and hides it again outside that range', () => {
    const { getByLabelText, getByText, queryByText } = renderScreen();
    const decrement = getByLabelText('Decrease Age');

    // DEFAULT_AGE (25) down to 18 is within the teen range.
    for (let i = DEFAULT_AGE; i > 18; i -= 1) {
      fireEvent.press(decrement);
    }
    expect(getByText("Since you're a teen")).toBeTruthy();

    // Keep going down to 10, out of the teen range on the low side.
    for (let i = 18; i > 10; i -= 1) {
      fireEvent.press(decrement);
    }
    expect(queryByText("Since you're a teen")).toBeNull();
  });

  it('always leaves Continue enabled and navigates to DiagnosisCare', () => {
    const { getByLabelText, navigation } = renderScreen();

    fireEvent.press(getByLabelText('Continue'));

    expect(navigation.navigate).toHaveBeenCalledWith('DiagnosisCare');
  });
});
