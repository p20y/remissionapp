import { createNativeStackNavigator } from '@react-navigation/native-stack';

import PlaceholderScreen from './PlaceholderScreen';
import type { OnboardingStackParamList } from './types';

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

function WelcomeScreen() {
  return (
    <PlaceholderScreen
      title="Welcome"
      subtitle="The real welcome/sign-in screens (ST-004) and onboarding steps (ST-101, ST-102) land here."
    />
  );
}

/**
 * Single-screen stub. ST-101/ST-102 will expand this into the real
 * "About you" -> "Diagnosis & care" flow and replace OnboardingStackParamList
 * accordingly.
 */
export default function OnboardingStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
    </Stack.Navigator>
  );
}
