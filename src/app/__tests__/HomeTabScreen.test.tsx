import { fireEvent, render } from '@testing-library/react-native';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import HomeTabScreen from '../HomeTabScreen';
import type { MainTabParamList, RootStackParamList } from '../types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

describe('HomeTabScreen', () => {
  it('opens the flare interstitial from I\'m having a flare', () => {
    const navigation = { navigate: jest.fn() } as unknown as Props['navigation'];
    const { getByLabelText } = render(
      <HomeTabScreen navigation={navigation} route={{} as Props['route']} />
    );

    fireEvent.press(getByLabelText("I'm having a flare"));

    expect(navigation.navigate).toHaveBeenCalledWith('FlareInterstitial');
  });
});
