import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Pressable, Text } from 'react-native';

import AboutYouScreen from '../features/onboarding/AboutYouScreen';
import { OnboardingProvider, useOnboarding } from '../features/onboarding/OnboardingContext';
import { useTheme } from '../theme';
import PlaceholderScreen from './PlaceholderScreen';
import type { OnboardingStackParamList } from './types';

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

type DiagnosisCareProps = NativeStackScreenProps<OnboardingStackParamList, 'DiagnosisCare'>;

/**
 * Stub for ST-102 — proves the onboarding context/navigation threads
 * through correctly (name/age/gender chosen on AboutYou are still in
 * context here) without implementing ST-102's actual diagnosis/treatment/
 * food-trigger fields.
 */
function DiagnosisCareStubScreen({ navigation }: DiagnosisCareProps) {
  const theme = useTheme();
  const { draft } = useOnboarding();
  return (
    <PlaceholderScreen
      title="Diagnosis & care"
      subtitle={`ST-102 lands here.${draft.name ? ` Hi, ${draft.name}.` : ''} Age ${draft.age}.`}
    >
      <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => navigation.goBack()}>
        <Text style={[theme.type.body, { color: theme.colors.primary, fontWeight: '700' }]}>‹ Back</Text>
      </Pressable>
    </PlaceholderScreen>
  );
}

/**
 * Signed-in users without a finished profile land here. Welcome/sign-in
 * live on AuthStack (ST-004); this stack is the about-you / diagnosis flow.
 */
export default function OnboardingStack() {
  return (
    <OnboardingProvider>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="AboutYou" component={AboutYouScreen} />
        <Stack.Screen name="DiagnosisCare" component={DiagnosisCareStubScreen} />
      </Stack.Navigator>
    </OnboardingProvider>
  );
}
