import { type ReactNode, createContext, useContext, useMemo, useState } from 'react';

import type { Gender } from '../../data/models/profile';

/**
 * Draft state for the whole onboarding flow (About You + Diagnosis & Care),
 * held in memory only — nothing here touches Firestore until ST-103 writes
 * the finished profile. Scoped to one `<OnboardingProvider>` per mount of
 * OnboardingStack, so it naturally resets if a different user ends up here.
 *
 * ST-101 owns the fields below. ST-102 extends this same interface/provider
 * with diagnosis, treatmentType, and foodTriggers rather than introducing a
 * second context — Continue on ST-102's screen reads and writes here too.
 */
export interface OnboardingDraft {
  name: string;
  age: number;
  gender: Gender | null;
}

export const DEFAULT_AGE = 25;

const MIN_TEEN_AGE = 11;
const MAX_TEEN_AGE = 18;

export function isTeenAge(age: number): boolean {
  return age >= MIN_TEEN_AGE && age <= MAX_TEEN_AGE;
}

function defaultDraft(): OnboardingDraft {
  return { name: '', age: DEFAULT_AGE, gender: null };
}

export interface OnboardingContextValue {
  draft: OnboardingDraft;
  /**
   * Both of these are *derived*, not independently settable — the mockup
   * shows them as a static "On" pill next to the card, not a switch (see
   * design/mockups.html Screen 01: `<span class="pill b">On</span>`).
   * Showing the card *is* the opt-in; there is nothing else to toggle
   * during onboarding. Whether a card exists = whether its flag is true.
   */
  cycleTrackingEnabled: boolean;
  teenWellnessEnabled: boolean;
  setName: (name: string) => void;
  setAge: (age: number) => void;
  setGender: (gender: Gender | null) => void;
}

const OnboardingContext = createContext<OnboardingContextValue | undefined>(undefined);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<OnboardingDraft>(defaultDraft);

  const value = useMemo<OnboardingContextValue>(
    () => ({
      draft,
      cycleTrackingEnabled: draft.gender === 'female',
      teenWellnessEnabled: isTeenAge(draft.age),
      setName: (name) => setDraft((prev) => ({ ...prev, name })),
      setAge: (age) => setDraft((prev) => ({ ...prev, age })),
      setGender: (gender) => setDraft((prev) => ({ ...prev, gender })),
    }),
    [draft]
  );

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding(): OnboardingContextValue {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
}
