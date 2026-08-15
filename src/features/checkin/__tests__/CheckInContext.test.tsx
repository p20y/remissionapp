import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import { checkInRepo } from '../../../data/repos/checkInRepo';
import { CheckInProvider, draftStorageKey, useCheckIn } from '../CheckInContext';
import { createDefaultDraft } from '../CheckInDraft';
import { draftToCheckInWrite } from '../draftToCheckIn';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

function wrapper(props: { date?: string; isFlare?: boolean; isTeen?: boolean; initialStep?: number }) {
  const { date = '2026-08-14', isFlare = false, isTeen = false, initialStep } = props;
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <CheckInProvider date={date} isFlare={isFlare} isTeen={isTeen} initialStep={initialStep}>
        {children}
      </CheckInProvider>
    );
  };
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.mocked(checkInRepo.getByDate).mockReset().mockResolvedValue(null);
  jest.useFakeTimers({ advanceTimers: true });
});

afterEach(() => {
  jest.useRealTimers();
});

describe('CheckInContext', () => {
  it('starts fresh (not restored) when there is no saved draft', async () => {
    const { result } = renderHook(() => useCheckIn(), { wrapper: wrapper({}) });

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.restoredFromDraft).toBe(false);
    expect(result.current.stepIndex).toBe(0);
    expect(result.current.draft.isFlare).toBe(false);
  });

  it('round-trips a draft through AsyncStorage: edits persist, then reload restores them at the same step', async () => {
    const date = '2026-08-14';
    const { result, unmount } = renderHook(() => useCheckIn(), { wrapper: wrapper({ date }) });
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => {
      result.current.updateDraft({ pain: 7, waterGlasses: 3 });
      result.current.goNext(); // -> stepIndex 1
    });

    // Advance past the debounce so the write actually happens.
    await act(async () => {
      jest.advanceTimersByTime(600);
    });

    const raw = await AsyncStorage.getItem(draftStorageKey(date));
    expect(raw).not.toBeNull();
    const persisted = JSON.parse(raw as string);
    expect(persisted.draft.pain).toBe(7);
    expect(persisted.draft.waterGlasses).toBe(3);
    expect(persisted.stepIndex).toBe(1);

    unmount();

    const { result: reopened } = renderHook(() => useCheckIn(), { wrapper: wrapper({ date }) });
    await waitFor(() => expect(reopened.current.loading).toBe(false));

    expect(reopened.current.restoredFromDraft).toBe(true);
    expect(reopened.current.draft.pain).toBe(7);
    expect(reopened.current.draft.waterGlasses).toBe(3);
    expect(reopened.current.stepIndex).toBe(1);
  });

  it('upgrades a restored non-flare draft to isFlare when reopened via the flare entry point', async () => {
    const date = '2026-08-14';
    const { result, unmount } = renderHook(() => useCheckIn(), { wrapper: wrapper({ date, isFlare: false }) });
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => result.current.updateDraft({ pain: 2 }));
    await act(async () => jest.advanceTimersByTime(600));
    unmount();

    const { result: reopened } = renderHook(() => useCheckIn(), { wrapper: wrapper({ date, isFlare: true }) });
    await waitFor(() => expect(reopened.current.loading).toBe(false));

    expect(reopened.current.draft.isFlare).toBe(true);
    expect(reopened.current.draft.pain).toBe(2); // rest of the draft is untouched
  });

  it('discardDraft clears storage and resets to a fresh draft at step 0', async () => {
    const date = '2026-08-14';
    const { result } = renderHook(() => useCheckIn(), { wrapper: wrapper({ date }) });
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => {
      result.current.updateDraft({ pain: 9 });
      result.current.goNext();
    });
    await act(async () => jest.advanceTimersByTime(600));

    await act(async () => {
      await result.current.discardDraft();
    });

    expect(result.current.draft.pain).toBe(0);
    expect(result.current.stepIndex).toBe(0);
    expect(await AsyncStorage.getItem(draftStorageKey(date))).toBeNull();
  });

  it('goBack returns false (and does not move) on the first step', async () => {
    const { result } = renderHook(() => useCheckIn(), { wrapper: wrapper({}) });
    await waitFor(() => expect(result.current.loading).toBe(false));

    let moved = true;
    act(() => {
      moved = result.current.goBack();
    });

    expect(moved).toBe(false);
    expect(result.current.stepIndex).toBe(0);
  });

  it('prefills from today\'s existing check-in when there is no AsyncStorage draft', async () => {
    const date = '2026-08-20';
    const existing = {
      id: 'existing-id',
      ...draftToCheckInWrite({ ...createDefaultDraft(date, false), pain: 5, mood: 'okay' }),
      createdAt: { seconds: 1, nanoseconds: 0 },
      updatedAt: { seconds: 1, nanoseconds: 0 },
    };
    jest.mocked(checkInRepo.getByDate).mockResolvedValue(existing);

    const { result } = renderHook(() => useCheckIn(), { wrapper: wrapper({ date, isFlare: false }) });
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.restoredFromDraft).toBe(false);
    expect(result.current.draft.pain).toBe(5);
    expect(result.current.draft.mood).toBe('okay');
    expect(result.current.draft.isFlare).toBe(false);
  });

  it('sets isFlare on an existing same-day check-in when reopened from the flare path', async () => {
    const date = '2026-08-21';
    const existing = {
      id: 'existing-id',
      ...draftToCheckInWrite({ ...createDefaultDraft(date, false), pain: 3 }),
      createdAt: { seconds: 1, nanoseconds: 0 },
      updatedAt: { seconds: 1, nanoseconds: 0 },
    };
    jest.mocked(checkInRepo.getByDate).mockResolvedValue(existing);

    const { result } = renderHook(() => useCheckIn(), { wrapper: wrapper({ date, isFlare: true }) });
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.draft.isFlare).toBe(true);
    expect(result.current.draft.pain).toBe(3);
  });
});
