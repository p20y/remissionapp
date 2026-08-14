import { createNativeStackNavigator } from '@react-navigation/native-stack';

import PlaceholderScreen from './PlaceholderScreen';
import type { OnboardingStackParamList } from './types';

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

function AboutYouScreen() {
  return (
    <PlaceholderScreen
      title="About you"
      subtitle="Onboarding steps land in ST-101 and ST-102."
    />
  );
}

/**
 * Signed-in users without a finished profile land here. Welcome/sign-in
 * live on AuthStack (ST-004); this stack is the about-you / diagnosis flow.
 */
export default function OnboardingStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AboutYou" component={AboutYouScreen} />
    </Stack.Navigator>
  );
}
