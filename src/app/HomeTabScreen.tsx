import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import HomeScreen from '../features/home/HomeScreen';
import type { MainTabParamList, RootStackParamList } from './types';

type HomeTabScreenProps = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

/** Wires the Home dashboard (ST-121) to navigation — see HomeScreen for the actual content. */
export default function HomeTabScreen({ navigation }: HomeTabScreenProps) {
  return (
    <HomeScreen
      onOpenFlare={() => navigation.navigate('FlareInterstitial')}
      onOpenCheckIn={() => navigation.navigate('CheckInModal', { isFlare: false })}
      onOpenComingSoon={(title, subtitle) => navigation.navigate('ComingSoon', { title, subtitle })}
    />
  );
}
