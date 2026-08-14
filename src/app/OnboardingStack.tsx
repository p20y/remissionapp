import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AboutYouScreen from '../features/onboarding/AboutYouScreen';
import DiagnosisCareScreen from '../features/onboarding/DiagnosisCareScreen';
import { OnboardingProvider } from '../features/onboarding/OnboardingContext';
import type { OnboardingStackParamList } from './types';

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

/**
 * Signed-in users without a finished profile land here. Welcome/sign-in
 * live on AuthStack (ST-004); this stack is the about-you / diagnosis flow.
 */
export default function OnboardingStack() {
  return (
    <OnboardingProvider>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="AboutYou" component={AboutYouScreen} />
        <Stack.Screen name="DiagnosisCare" component={DiagnosisCareScreen} />
      </Stack.Navigator>
    </OnboardingProvider>
  );
}
