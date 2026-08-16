import { fireEvent, render } from '@testing-library/react-native';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import TrackHomeScreen from '../TrackHomeScreen';
import type { MainTabParamList, RootStackParamList, TrackStackParamList } from '../types';

type Props = CompositeScreenProps<
  NativeStackScreenProps<TrackStackParamList, 'TrackHome'>,
  CompositeScreenProps<BottomTabScreenProps<MainTabParamList, 'Track'>, NativeStackScreenProps<RootStackParamList>>
>;

function renderScreen() {
  const navigation = { navigate: jest.fn() } as unknown as Props['navigation'];
  const utils = render(<TrackHomeScreen navigation={navigation} route={{} as Props['route']} />);
  return { ...utils, navigation };
}

describe('TrackHomeScreen', () => {
  it('opens a non-flare check-in from Daily check-in', () => {
    const { getByLabelText, navigation } = renderScreen();

    fireEvent.press(getByLabelText('Daily check-in'));

    expect(navigation.navigate).toHaveBeenCalledWith('CheckInModal', { isFlare: false });
  });

  it('opens the meal log from Log a meal', () => {
    const { getByLabelText, navigation } = renderScreen();

    fireEvent.press(getByLabelText('Log a meal'));

    expect(navigation.navigate).toHaveBeenCalledWith('MealLog');
  });
});
