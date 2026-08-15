import { render } from '@testing-library/react-native';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import HomeTabScreen from '../HomeTabScreen';
import type { MainTabParamList, RootStackParamList } from '../types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

type HomeScreenProps = {
  onOpenFlare: () => void;
  onOpenCheckIn: () => void;
  onOpenComingSoon: (title: string, subtitle: string) => void;
};

// HomeTabScreen's only job is wiring HomeScreen's callback props to
// navigation (see ST-121) — HomeScreen's own behavior is covered by
// src/features/home/__tests__/HomeScreen.test.tsx. Mocking it here keeps
// this test from needing ProfileProvider/checkInRepo context.
const mockHomeScreen = jest.fn((_props: HomeScreenProps) => null);
jest.mock('../../features/home/HomeScreen', () => ({
  __esModule: true,
  default: (props: HomeScreenProps) => mockHomeScreen(props),
}));

function renderTab() {
  const navigation = { navigate: jest.fn() } as unknown as Props['navigation'];
  render(<HomeTabScreen navigation={navigation} route={{} as Props['route']} />);
  const props = mockHomeScreen.mock.calls[0][0];
  return { navigation, props };
}

beforeEach(() => {
  mockHomeScreen.mockClear();
});

describe('HomeTabScreen', () => {
  it('wires onOpenFlare to navigate to FlareInterstitial', () => {
    const { navigation, props } = renderTab();
    props.onOpenFlare();
    expect(navigation.navigate).toHaveBeenCalledWith('FlareInterstitial');
  });

  it('wires onOpenCheckIn to navigate to CheckInModal with isFlare: false', () => {
    const { navigation, props } = renderTab();
    props.onOpenCheckIn();
    expect(navigation.navigate).toHaveBeenCalledWith('CheckInModal', { isFlare: false });
  });

  it('wires onOpenComingSoon to navigate to ComingSoon with the given title/subtitle', () => {
    const { navigation, props } = renderTab();
    props.onOpenComingSoon('Breathe', 'Guided breathing exercises land in ST-401.');
    expect(navigation.navigate).toHaveBeenCalledWith('ComingSoon', {
      title: 'Breathe',
      subtitle: 'Guided breathing exercises land in ST-401.',
    });
  });
});
