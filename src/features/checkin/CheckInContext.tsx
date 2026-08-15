import AsyncStorage from '@react-native-async-storage/async-storage';
import { type ReactNode, createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { type CheckInDraft, createDefaultDraft } from './CheckInDraft';
import { checkInToDraft } from './draftToCheckIn';
import { fetchExistingCheckIn } from './existingCheckIn';
import { type CheckInStepId, computeSteps } from './steps';

const SAVE_DEBOUNCE_MS = 500;

export function draftStorageKey(date: string): string {
  return `checkin-draft-${date}`;
}

interface PersistedCheckIn {
  draft: CheckInDraft;
  stepIndex: number;
}

function isPersistedCheckIn(value: unknown): value is PersistedCheckIn {
  return (
    typeof value === 'object' &&
    value !== null &&
    'draft' in value &&
    typeof (value as { stepIndex?: unknown }).stepIndex === 'number'
  );
}

export interface CheckInContextValue {
  draft: CheckInDraft;
  updateDraft: (patch: Partial<CheckInDraft>) => void;
  steps: CheckInStepId[];
  stepIndex: number;
  currentStep: CheckInStepId;
  goNext: () => void;
  /** Returns false when already on the first step (nothing to go back to — caller should offer the close-confirm instead). */
  goBack: () => boolean;
  goToStep: (index: number) => void;
  /** True once the AsyncStorage load attempt (success or not) has resolved — gates rendering the real wizard vs. a brief loading state. */
  loading: boolean;
  /** True if this session picked up an existing draft rather than starting fresh — drives the "Picked up where you left off" banner. */
  restoredFromDraft: boolean;
  discardDraft: () => Promise<void>;
  /** Drops the AsyncStorage draft without resetting in-memory state — used after a successful save. */
  clearPersistedDraft: () => Promise<void>;
}

const CheckInContext = createContext<CheckInContextValue | undefined>(undefined);

export interface CheckInProviderProps {
  date: string;
  isFlare: boolean;
  isTeen: boolean;
  initialStep?: number;
  children: ReactNode;
}

export function CheckInProvider({ date, isFlare, isTeen, initialStep, children }: CheckInProviderProps) {
  const steps = useMemo(() => computeSteps(isTeen), [isTeen]);
  const storageKey = useMemo(() => draftStorageKey(date), [date]);

  const [draft, setDraft] = useState<CheckInDraft>(() => createDefaultDraft(date, isFlare));
  const [stepIndex, setStepIndex] = useState(() =>
    Math.min(Math.max(initialStep ?? 0, 0), steps.length - 1)
  );
  const [loading, setLoading] = useState(true);
  const [restoredFromDraft, setRestoredFromDraft] = useState(false);

  // Load once on mount. Intentionally not re-run on prop changes — a
  // reopened wizard for a different date/flare-ness gets a fresh provider
  // instance from the caller (see CheckInWizard), not a live prop swap.
  useEffect(() => {
    let cancelled = false;

    AsyncStorage.getItem(storageKey)
      .then(async (raw) => {
        if (cancelled) return;
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (!isPersistedCheckIn(parsed)) return;

          setDraft(
            // A flare-mode open should never silently downgrade an
            // already-flagged flare, but it *can* upgrade a draft that was
            // started as a plain check-in earlier the same day.
            isFlare && !parsed.draft.isFlare ? { ...parsed.draft, isFlare: true } : parsed.draft
          );
          setStepIndex(Math.min(Math.max(parsed.stepIndex, 0), steps.length - 1));
          setRestoredFromDraft(true);
          return;
        }

        const existing = await fetchExistingCheckIn(date);
        if (cancelled || !existing) return;
        setDraft(checkInToDraft(existing, isFlare));
      })
      .catch((error) => {
        console.warn('[checkin] failed to load saved draft:', error);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced persistence — every draft/step change schedules a save;
  // rapid edits (e.g. dragging a slider) collapse into one write.
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (loading) return; // don't immediately re-save what we just loaded

    if (saveTimeout.current) clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(() => {
      const payload: PersistedCheckIn = { draft, stepIndex };
      AsyncStorage.setItem(storageKey, JSON.stringify(payload)).catch((error) => {
        console.warn('[checkin] failed to save draft:', error);
      });
    }, SAVE_DEBOUNCE_MS);

    return () => {
      if (saveTimeout.current) clearTimeout(saveTimeout.current);
    };
  }, [draft, stepIndex, loading, storageKey]);

  const value = useMemo<CheckInContextValue>(
    () => ({
      draft,
      updateDraft: (patch) => setDraft((prev) => ({ ...prev, ...patch })),
      steps,
      stepIndex,
      currentStep: steps[stepIndex],
      goNext: () => setStepIndex((i) => Math.min(i + 1, steps.length - 1)),
      goBack: () => {
        let moved = false;
        setStepIndex((i) => {
          if (i > 0) {
            moved = true;
            return i - 1;
          }
          return i;
        });
        return moved;
      },
      goToStep: (index) => setStepIndex(Math.min(Math.max(index, 0), steps.length - 1)),
      loading,
      restoredFromDraft,
      discardDraft: async () => {
        if (saveTimeout.current) clearTimeout(saveTimeout.current);
        await AsyncStorage.removeItem(storageKey);
        setDraft(createDefaultDraft(date, isFlare));
        setStepIndex(0);
        setRestoredFromDraft(false);
      },
      clearPersistedDraft: async () => {
        if (saveTimeout.current) clearTimeout(saveTimeout.current);
        await AsyncStorage.removeItem(storageKey);
      },
    }),
    [draft, steps, stepIndex, loading, restoredFromDraft, storageKey, date, isFlare]
  );

  return <CheckInContext.Provider value={value}>{children}</CheckInContext.Provider>;
}

export function useCheckIn(): CheckInContextValue {
  const context = useContext(CheckInContext);
  if (!context) {
    throw new Error('useCheckIn must be used within a CheckInProvider');
  }
  return context;
}
