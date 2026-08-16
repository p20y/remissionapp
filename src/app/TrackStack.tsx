import { createNativeStackNavigator } from '@react-navigation/native-stack';

import MealLogRouteScreen from './MealLogRouteScreen';
import TrackHomeScreen from './TrackHomeScreen';
import type { TrackStackParamList } from './types';

const Stack = createNativeStackNavigator<TrackStackParamList>();

/**
 * The Track tab is its own stack (not a flat screen) so it can host both
 * the hub (daily check-in, meal log entry points) and Meal log itself
 * (ST-211), without reshaping MainTabs later for ST-221's bathroom trends —
 * same reasoning as MoreStack.
 */
export default function TrackStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TrackHome" component={TrackHomeScreen} />
      <Stack.Screen name="MealLog" component={MealLogRouteScreen} />
    </Stack.Navigator>
  );
}
