import { DarkTheme, DefaultTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View } from 'react-native';

import { dark, light, useTheme } from '../theme';
import AuthStack from './AuthStack';
import CheckInModalScreen from './CheckInModalScreen';
import MainTabs from './MainTabs';
import OnboardingStack from './OnboardingStack';
import { useAuth } from './providers/AuthProvider';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

// TODO(ST-103): replace with a real check — e.g. a listener on the user's
// profile doc (`profile.onboardingComplete === true`). Hardcoded false so
// signed-in users without a profile still see onboarding until that wiring.
const hasProfile = false;

function buildNavigationTheme(scheme: 'light' | 'dark'): Theme {
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const colors = scheme === 'dark' ? dark : light;
  return {
    ...base,
    dark: scheme === 'dark',
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.bg,
      card: colors.card,
      text: colors.ink,
      border: colors.line,
    },
  };
}

function Splash() {
  const theme = useTheme();
  return (
    <View
      accessibilityLabel="Loading"
      style={{ flex: 1, backgroundColor: theme.colors.bg }}
    />
  );
}

export default function RootNavigator() {
  const theme = useTheme();
  const { user, initializing } = useAuth();
  const navigationTheme = buildNavigationTheme(theme.scheme);

  if (initializing) {
    return <Splash />;
  }

  const signedIn = user !== null;
  const navigatorKey = !signedIn ? 'auth' : hasProfile ? 'main' : 'onboarding';

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator key={navigatorKey} screenOptions={{ headerShown: false }}>
        {!signedIn ? (
          <Stack.Screen name="Auth" component={AuthStack} />
        ) : !hasProfile ? (
          <Stack.Screen name="Onboarding" component={OnboardingStack} />
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen
              name="CheckInModal"
              component={CheckInModalScreen}
              // Presented as a full-screen modal per ARCHITECTURE §10. Android's
              // hardware back button pops the topmost screen in this stack by
              // default, so it closes the modal back to Main rather than exiting
              // the app — no custom BackHandler needed.
              options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
