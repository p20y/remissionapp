import type { NavigatorScreenParams } from '@react-navigation/native';

/**
 * Top-level stack: either the onboarding flow or the main tabs are mounted
 * (see RootNavigator's `hasProfile` switch), plus the full-screen Check-in
 * modal, which sits as a sibling so it can be reached from any tab.
 */
export type RootStackParamList = {
  Onboarding: NavigatorScreenParams<OnboardingStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
  CheckInModal: { isFlare?: boolean; initialStep?: number } | undefined;
};

/**
 * ST-101/ST-102 will replace this single placeholder route with the real
 * "About you" / "Diagnosis & care" screens.
 */
export type OnboardingStackParamList = {
  Welcome: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Track: undefined;
  Calendar: undefined;
  More: undefined;
};
