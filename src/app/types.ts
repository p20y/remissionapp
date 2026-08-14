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
 * ST-102 will replace DiagnosisCare's stub content with the real
 * diagnosis/treatment/food-trigger screen; the route itself is wired now
 * so ST-101's Continue button has somewhere real to navigate to.
 */
export type OnboardingStackParamList = {
  AboutYou: undefined;
  DiagnosisCare: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Track: undefined;
  Calendar: undefined;
  More: NavigatorScreenParams<MoreStackParamList>;
};

/**
 * ST-201 will add Medications / PostDoseLog here per ARCHITECTURE §10's nav
 * map. ComponentGallery is dev-only (see MoreStack.tsx) but still needs a
 * real route so `navigation.navigate('ComponentGallery')` type-checks.
 */
export type MoreStackParamList = {
  MoreHome: undefined;
  ComponentGallery: undefined;
};
