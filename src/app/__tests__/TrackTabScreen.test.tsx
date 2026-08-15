import { fireEvent, render } from '@testing-library/react-native';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import TrackTabScreen from '../TrackTabScreen';
import type { MainTabParamList, RootStackParamList } from '../types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Track'>,
  NativeStackScreenProps<RootStackParamList>
>;

describe('TrackTabScreen', () => {
  it('opens a non-flare check-in from Daily check-in', () => {
    const navigation = { navigate: jest.fn() } as unknown as Props['navigation'];
    const { getByLabelText } = render(
      <TrackTabScreen navigation={navigation} route={{} as Props['route']} />
    );

    fireEvent.press(getByLabelText('Daily check-in'));

    expect(navigation.navigate).toHaveBeenCalledWith('CheckInModal', { isFlare: false });
  });
});
