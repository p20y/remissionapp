import type { NavigatorScreenParams } from '@react-navigation/native';

/**
 * Top-level stack: Auth (unsigned), Onboarding (signed-in, no profile yet),
 * or Main tabs. Flare interstitial and Check-in sit as siblings of Main so
 * they can be reached from any tab.
 */
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Onboarding: NavigatorScreenParams<OnboardingStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
  FlareInterstitial: undefined;
  CheckInModal: { isFlare?: boolean; initialStep?: number } | undefined;
  /** Themed stub for a quick-link whose real destination (ST-401/402/313, ...) hasn't merged yet. */
  ComingSoon: { title: string; subtitle: string };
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
  Track: NavigatorScreenParams<TrackStackParamList>;
  Calendar: undefined;
  More: NavigatorScreenParams<MoreStackParamList>;
};

/** ST-221 will add Bathroom trends here per ARCHITECTURE §10's nav map. */
export type TrackStackParamList = {
  TrackHome: undefined;
  MealLog: undefined;
};

/**
 * ST-201 will add Medications / PostDoseLog here per ARCHITECTURE §10's nav
 * map. ComponentGallery is dev-only (see MoreStack.tsx) but still needs a
 * real route so `navigation.navigate('ComponentGallery')` type-checks.
 */
export type MoreStackParamList = {
  MoreHome: undefined;
  ComponentGallery: undefined;
  Medications: undefined;
  MedicationForm: { medicationId?: string } | undefined;
  /** Screen 13 (ST-204) — reached from the post-dose prompt after marking an injectable dose taken. */
  PostDoseLogInjectable: { medicationId: string; doseId: string };
  /** Screen 14 (ST-205) — the same prompt, but after an oral/liquid dose. */
  PostDoseLogOral: { medicationId: string; doseId: string };
  /** Dev-only (ST-202 AC #3) — lists currently-scheduled local notifications. */
  NotificationsDebug: undefined;
};
