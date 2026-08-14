import type { NavigatorScreenParams } from '@react-navigation/native';

/**
 * Top-level stack: Auth (unsigned), Onboarding (signed-in, no profile yet),
 * or Main tabs. The Check-in modal sits as a sibling of Main so it can be
 * reached from any tab.
 */
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Onboarding: NavigatorScreenParams<OnboardingStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
  CheckInModal: { isFlare?: boolean; initialStep?: number } | undefined;
};

export type AuthStackParamList = {
  Welcome: undefined;
  SignIn: undefined;
};

/**
 * ST-101/ST-102 will replace this placeholder with the real
 * "About you" / "Diagnosis & care" screens.
 */
export type OnboardingStackParamList = {
  AboutYou: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Track: undefined;
  Calendar: undefined;
  More: undefined;
};
