import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import MealLogScreen from '../features/meals/MealLogScreen';
import type { TrackStackParamList } from './types';

type Props = NativeStackScreenProps<TrackStackParamList, 'MealLog'>;

export default function MealLogRouteScreen({ navigation }: Props) {
  return <MealLogScreen onBack={() => navigation.goBack()} />;
}
