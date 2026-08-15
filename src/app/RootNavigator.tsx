import { DarkTheme, DefaultTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View } from 'react-native';

import FlareInterstitialScreen from '../features/checkin/FlareInterstitialScreen';
import { dark, light, useTheme } from '../theme';
import AuthStack from './AuthStack';
import CheckInModalScreen from './CheckInModalScreen';
import ComingSoonScreen from './ComingSoonScreen';
import MainTabs from './MainTabs';
import { navigationRef } from './navigationRef';
import OnboardingStack from './OnboardingStack';
import { useAuth } from './providers/AuthProvider';
import { useProfile } from './providers/ProfileProvider';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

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
  const { profile, loading: profileLoading } = useProfile();
  const navigationTheme = buildNavigationTheme(theme.scheme);

  const signedIn = user !== null;

  // Splash covers both "auth hasn't resolved yet" and, once signed in,
  // "the profile subscription's first snapshot hasn't arrived yet" — the
  // second case is what stops a relaunch from flashing Onboarding before
  // settling on Main (AC #3).
  if (initializing || (signedIn && profileLoading)) {
    return <Splash />;
  }

  const hasProfile = profile !== null && profile.onboardingComplete === true;
  const navigatorKey = !signedIn ? 'auth' : hasProfile ? 'main' : 'onboarding';

  return (
    <NavigationContainer ref={navigationRef} theme={navigationTheme}>
      <Stack.Navigator key={navigatorKey} screenOptions={{ headerShown: false }}>
        {!signedIn ? (
          <Stack.Screen name="Auth" component={AuthStack} />
        ) : !hasProfile ? (
          <Stack.Screen name="Onboarding" component={OnboardingStack} />
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen
              name="FlareInterstitial"
              component={FlareInterstitialScreen}
              options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }}
            />
            <Stack.Screen
              name="CheckInModal"
              component={CheckInModalScreen}
              // Presented as a full-screen modal per ARCHITECTURE §10. Android's
              // hardware back button pops the topmost screen in this stack by
              // default, so it closes the modal back to Main rather than exiting
              // the app. The wizard intercepts back to offer save-for-later.
              options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }}
            />
            <Stack.Screen
              name="ComingSoon"
              component={ComingSoonScreen}
              options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
