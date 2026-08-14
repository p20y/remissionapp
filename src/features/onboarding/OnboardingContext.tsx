import { type ReactNode, createContext, useContext, useMemo, useState } from 'react';

import type { Diagnosis, Gender, TreatmentType } from '../../data/models/profile';

/**
 * Draft state for the whole onboarding flow (About You + Diagnosis & Care),
 * held in memory only — nothing here touches Firestore until ST-103 writes
 * the finished profile. Scoped to one `<OnboardingProvider>` per mount of
 * OnboardingStack, so it naturally resets if a different user ends up here.
 */
export interface OnboardingDraft {
  name: string;
  age: number;
  gender: Gender | null;
  /**
   * UI-level choice, not the persisted shape — 'not_sure' isn't a real
   * `Diagnosis` enum value, it maps to `diagnosis: null` (an explicit "not
   * sure yet" answer) via the derived `diagnosis` field below. `null` here
   * means "hasn't answered at all" (maps to `diagnosis: undefined`).
   */
  diagnosisChoice: DiagnosisChoice | null;
  treatmentType: TreatmentType | null;
  /** Always stored lowercase + trimmed + deduped — see `addFoodTrigger`. */
  foodTriggers: string[];
}

export type DiagnosisChoice = 'crohns' | 'uc' | 'ibdu' | 'not_sure';

export const DEFAULT_AGE = 25;

const MIN_TEEN_AGE = 11;
const MAX_TEEN_AGE = 18;

export function isTeenAge(age: number): boolean {
  return age >= MIN_TEEN_AGE && age <= MAX_TEEN_AGE;
}

/**
 * `optIn` exists separately from age so this stays correct once ST-504
 * adds a Settings toggle to turn the teen check-in step off — see the
 * `teenQuestionsEnabled` flag ARCHITECTURE §10/BACKLOG ST-231 already
 * anticipate. Onboarding always passes `true` today, since there's no
 * toggle to turn it off yet (showing the card at all *is* the opt-in).
 */
export function deriveProfileFlags(age: number, optIn: boolean): { isTeen: boolean } {
  return { isTeen: isTeenAge(age) && optIn };
}

/** Lowercase + trim, matching the storage convention `matchTriggers` (ST-212) will later match meal text against. */
export function normalizeTrigger(raw: string): string {
  return raw.trim().toLowerCase();
}

/**
 * Adds a custom trigger, case-insensitively deduped against what's already
 * there (everything is stored normalized, so a plain `includes` check is
 * enough). Returns the *same array reference* when there's nothing to add
 * (empty input or an existing entry), so callers can use it directly as a
 * setState updater without extra empty-input branching.
 */
export function addFoodTrigger(existing: string[], raw: string): string[] {
  const normalized = normalizeTrigger(raw);
  if (!normalized || existing.includes(normalized)) {
    return existing;
  }
  return [...existing, normalized];
}

function defaultDraft(): OnboardingDraft {
  return {
    name: '',
    age: DEFAULT_AGE,
    gender: null,
    diagnosisChoice: null,
    treatmentType: null,
    foodTriggers: [],
  };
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
  /** `diagnosisChoice` translated into the shape ST-103 will persist: undefined = unanswered, null = "Not sure yet", else the real enum value. */
  diagnosis: Diagnosis | null | undefined;
  setName: (name: string) => void;
  setAge: (age: number) => void;
  setGender: (gender: Gender | null) => void;
  setDiagnosisChoice: (choice: DiagnosisChoice | null) => void;
  setTreatmentType: (type: TreatmentType | null) => void;
  setFoodTriggers: (triggers: string[]) => void;
}

const OnboardingContext = createContext<OnboardingContextValue | undefined>(undefined);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<OnboardingDraft>(defaultDraft);

  const value = useMemo<OnboardingContextValue>(() => {
    const diagnosis: Diagnosis | null | undefined =
      draft.diagnosisChoice === null ? undefined : draft.diagnosisChoice === 'not_sure' ? null : draft.diagnosisChoice;

    return {
      draft,
      cycleTrackingEnabled: draft.gender === 'female',
      teenWellnessEnabled: isTeenAge(draft.age),
      diagnosis,
      setName: (name) => setDraft((prev) => ({ ...prev, name })),
      setAge: (age) => setDraft((prev) => ({ ...prev, age })),
      setGender: (gender) => setDraft((prev) => ({ ...prev, gender })),
      setDiagnosisChoice: (choice) => setDraft((prev) => ({ ...prev, diagnosisChoice: choice })),
      setTreatmentType: (type) => setDraft((prev) => ({ ...prev, treatmentType: type })),
      setFoodTriggers: (triggers) => setDraft((prev) => ({ ...prev, foodTriggers: triggers })),
    };
  }, [draft]);

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding(): OnboardingContextValue {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
}
