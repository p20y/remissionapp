import { fireEvent, render } from '@testing-library/react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../app/types';
import FlareInterstitialScreen from '../FlareInterstitialScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'FlareInterstitial'>;

function renderScreen() {
  const navigation = {
    goBack: jest.fn(),
    replace: jest.fn(),
  } as unknown as Props['navigation'];
  const utils = render(
    <FlareInterstitialScreen navigation={navigation} route={{} as Props['route']} />
  );
  return { ...utils, navigation };
}

describe('FlareInterstitialScreen', () => {
  it('shows the empathy headline, Log my flare, and the safety card', () => {
    const { getByText, getByLabelText } = renderScreen();

    expect(getByText("Sorry you're feeling rough.")).toBeTruthy();
    expect(getByLabelText('Log my flare')).toBeTruthy();
    expect(getByText('Tell someone?')).toBeTruthy();
    expect(
      getByText(
        "If you feel really bad — a lot of blood, can't keep water down, bad fever — tell an adult and call your GI team."
      )
    ).toBeTruthy();
  });

  it('hides Breathing and Emergency card until those stories ship', () => {
    const { queryByLabelText, queryByText } = renderScreen();

    expect(queryByLabelText('Breathe with me first')).toBeNull();
    expect(queryByText('Breathe with me first')).toBeNull();
    expect(queryByLabelText('View my emergency card')).toBeNull();
    expect(queryByText('View my emergency card ›')).toBeNull();
  });

  it('Log my flare replaces this screen with a flare-flagged check-in', () => {
    const { getByLabelText, navigation } = renderScreen();

    fireEvent.press(getByLabelText('Log my flare'));

    expect(navigation.replace).toHaveBeenCalledWith('CheckInModal', { isFlare: true });
  });

  it('Close returns to the previous screen', () => {
    const { getByLabelText, navigation } = renderScreen();

    fireEvent.press(getByLabelText('Close'));

    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });
});
