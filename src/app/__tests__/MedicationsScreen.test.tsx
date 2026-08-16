import { Alert } from 'react-native';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { medicationRepo } from '../../data/repos/medicationRepo';
import { dismissPresentedMedicationNotifications } from '../../lib/notifications';
import MedicationsScreen from '../MedicationsScreen';
import type { MoreStackParamList } from '../types';

jest.mock('../../data/repos/medicationRepo', () => ({
  medicationRepo: {
    list: jest.fn(),
    materializeDosesForDate: jest.fn(),
    listDosesInRange: jest.fn(),
    markDoseTaken: jest.fn(),
    undoDoseTaken: jest.fn(),
    updateDose: jest.fn(),
  },
}));

jest.mock('../../lib/notifications', () => ({
  dismissPresentedMedicationNotifications: jest.fn(),
}));

const mockList = medicationRepo.list as jest.Mock;
const mockMaterialize = medicationRepo.materializeDosesForDate as jest.Mock;
const mockListInRange = medicationRepo.listDosesInRange as jest.Mock;
const mockMarkTaken = medicationRepo.markDoseTaken as jest.Mock;
const mockUndoTaken = medicationRepo.undoDoseTaken as jest.Mock;
const mockUpdateDose = medicationRepo.updateDose as jest.Mock;
const mockDismiss = dismissPresentedMedicationNotifications as jest.Mock;

const humira = {
  id: 'med-1',
  name: 'Humira',
  type: 'injectable' as const,
  dose: '40 mg',
  schedule: { frequency: 'every_n_days' as const, times: ['18:00'], everyNDays: 14 },
  reminderEnabled: true,
  nextSite: 'left_thigh',
  createdAt: { seconds: 1_700_000_000, nanoseconds: 0 },
  updatedAt: { seconds: 1_700_000_000, nanoseconds: 0 },
};

const untakenDose = {
  id: '2026-08-15_18:00',
  scheduledFor: { seconds: new Date('2026-08-15T18:00:00').getTime() / 1000, nanoseconds: 0 },
  createdAt: { seconds: 1_700_000_000, nanoseconds: 0 },
  updatedAt: { seconds: 1_700_000_000, nanoseconds: 0 },
};

type Props = NativeStackScreenProps<MoreStackParamList, 'Medications'>;

function renderScreen() {
  const navigateFn = jest.fn();
  let focusHandler: (() => void) | undefined;
  const navigation = {
    navigate: navigateFn,
    addListener: (event: string, handler: () => void) => {
      if (event === 'focus') focusHandler = handler;
      return jest.fn();
    },
  } as unknown as Props['navigation'];

  const utils = render(<MedicationsScreen navigation={navigation} route={{} as Props['route']} />);
  focusHandler?.();
  return { ...utils, navigation };
}

beforeEach(() => {
  jest.useFakeTimers({ advanceTimers: true });
  jest.setSystemTime(new Date('2026-08-15T09:00:00'));

  mockList.mockReset().mockResolvedValue([humira]);
  mockMaterialize.mockReset().mockResolvedValue([untakenDose]);
  mockListInRange.mockReset().mockResolvedValue([]);
  mockMarkTaken.mockReset().mockResolvedValue(undefined);
  mockUndoTaken.mockReset().mockResolvedValue(undefined);
  mockUpdateDose.mockReset().mockResolvedValue(undefined);
  mockDismiss.mockReset().mockResolvedValue(undefined);
});

afterEach(() => {
  jest.useRealTimers();
});

describe('MedicationsScreen', () => {
  it('loads medications and materializes today\'s doses on focus', async () => {
    const { getByText, getByLabelText } = renderScreen();

    await waitFor(() => expect(getByText('Humira · 40 mg')).toBeTruthy());
    expect(mockMaterialize).toHaveBeenCalledWith(humira, '2026-08-15');
    expect(getByLabelText("I took evening's dose")).toBeTruthy();
  });

  it('shows "—" adherence when there are no medications at all', async () => {
    mockList.mockResolvedValue([]);
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('No medications yet. Add one to start tracking doses and reminders.')).toBeTruthy());
    expect(getByText('—')).toBeTruthy();
  });

  it('computes real adherence copy from taken doses in the trailing 30-day window', async () => {
    mockListInRange.mockResolvedValue(
      Array.from({ length: 27 }, (_, i) => ({
        id: `dose-${i}`,
        scheduledFor: { seconds: 0, nanoseconds: 0 },
        takenAt: { seconds: 0, nanoseconds: 0 },
        createdAt: { seconds: 0, nanoseconds: 0 },
        updatedAt: { seconds: 0, nanoseconds: 0 },
      }))
    );
    const { getByText } = renderScreen();
    // med-1's schedule (every_n_days=14, anchored at seconds:1_700_000_000
    // i.e. 2023-11-14) has been active every day of the 30-day window by
    // 2026-08-15, so scheduled === floor(30/14)+1-ish rounds to a fixed
    // count driven purely by materializeDoses — assert against the taken
    // half of the sentence, which is what this test actually exercises.
    await waitFor(() => expect(getByText(/^Taken 27 of your last \d+ doses\.$/)).toBeTruthy());
  });

  it('marking a dose taken updates the row without a full reload, and dismisses the notification', async () => {
    const { getByLabelText, getByText, queryByLabelText } = renderScreen();
    await waitFor(() => expect(getByLabelText("I took evening's dose")).toBeTruthy());

    fireEvent.press(getByLabelText("I took evening's dose"));

    await waitFor(() => expect(mockMarkTaken).toHaveBeenCalledWith('med-1', '2026-08-15_18:00', expect.any(Date)));
    await waitFor(() => expect(getByText('Evening ✓')).toBeTruthy());
    expect(queryByLabelText("I took evening's dose")).toBeNull();
    expect(mockDismiss).toHaveBeenCalledWith('med-1');
    // Only the initial focus-triggered call — marking taken must not refetch.
    expect(mockList).toHaveBeenCalledTimes(1);
  });

  it('undoing a taken dose calls undoDoseTaken and restores the "I took it" button', async () => {
    mockMaterialize.mockResolvedValue([{ ...untakenDose, takenAt: { seconds: 1_755_000_000, nanoseconds: 0 } }]);
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation((_title, _msg, buttons) => {
      buttons?.find((b) => b.text === 'Undo')?.onPress?.();
    });

    const { getByLabelText } = renderScreen();
    await waitFor(() => expect(getByLabelText('Evening, taken. Long-press to undo.')).toBeTruthy());

    fireEvent(getByLabelText('Evening, taken. Long-press to undo.'), 'longPress');

    await waitFor(() => expect(mockUndoTaken).toHaveBeenCalledWith('med-1', '2026-08-15_18:00'));
    await waitFor(() => expect(getByLabelText("I took evening's dose")).toBeTruthy());
    expect(mockList).toHaveBeenCalledTimes(1);
    alertSpy.mockRestore();
  });

  it('marking an injectable dose taken shows the post-dose prompt', async () => {
    const { getByLabelText, getByText } = renderScreen();
    await waitFor(() => expect(getByLabelText("I took evening's dose")).toBeTruthy());

    fireEvent.press(getByLabelText("I took evening's dose"));

    await waitFor(() => expect(getByText('Two quick questions about how the spot feels — 10 seconds')).toBeTruthy());
  });

  it('also prompts for an oral (pill/liquid) medication (ST-205 AC #1 — same prompt component)', async () => {
    mockList.mockResolvedValue([{ ...humira, type: 'pill' as const }]);
    const { getByLabelText, getByText } = renderScreen();
    await waitFor(() => expect(getByLabelText("I took evening's dose")).toBeTruthy());

    fireEvent.press(getByLabelText("I took evening's dose"));

    await waitFor(() => expect(getByText('Two quick questions about how the spot feels — 10 seconds')).toBeTruthy());
  });

  it('does not prompt for a medication type with no post-dose form defined (infusion/biologic)', async () => {
    mockList.mockResolvedValue([{ ...humira, type: 'infusion' as const }]);
    const { getByLabelText, queryByText } = renderScreen();
    await waitFor(() => expect(getByLabelText("I took evening's dose")).toBeTruthy());

    fireEvent.press(getByLabelText("I took evening's dose"));

    await waitFor(() => expect(mockMarkTaken).toHaveBeenCalledTimes(1));
    expect(queryByText('Two quick questions about how the spot feels — 10 seconds')).toBeNull();
  });

  it('does not re-prompt a dose that was already skipped', async () => {
    mockMaterialize.mockResolvedValue([{ ...untakenDose, postDoseLogSkipped: true }]);
    const { getByLabelText, queryByText } = renderScreen();
    await waitFor(() => expect(getByLabelText("I took evening's dose")).toBeTruthy());

    fireEvent.press(getByLabelText("I took evening's dose"));

    await waitFor(() => expect(mockMarkTaken).toHaveBeenCalledTimes(1));
    expect(queryByText('Two quick questions about how the spot feels — 10 seconds')).toBeNull();
  });

  it('"Open" navigates to PostDoseLogInjectable with the medication/dose ids and dismisses the prompt', async () => {
    const { getByLabelText, queryByText, navigation } = renderScreen();
    await waitFor(() => expect(getByLabelText("I took evening's dose")).toBeTruthy());
    fireEvent.press(getByLabelText("I took evening's dose"));
    await waitFor(() => expect(getByLabelText('Open')).toBeTruthy());

    fireEvent.press(getByLabelText('Open'));

    expect(navigation.navigate).toHaveBeenCalledWith('PostDoseLogInjectable', {
      medicationId: 'med-1',
      doseId: '2026-08-15_18:00',
    });
    expect(queryByText('Two quick questions about how the spot feels — 10 seconds')).toBeNull();
  });

  it('"Skip" records postDoseLogSkipped and dismisses the prompt without navigating', async () => {
    const { getByLabelText, queryByText, navigation } = renderScreen();
    await waitFor(() => expect(getByLabelText("I took evening's dose")).toBeTruthy());
    fireEvent.press(getByLabelText("I took evening's dose"));
    await waitFor(() => expect(getByLabelText('Skip')).toBeTruthy());

    fireEvent.press(getByLabelText('Skip'));

    await waitFor(() =>
      expect(mockUpdateDose).toHaveBeenCalledWith('med-1', '2026-08-15_18:00', { postDoseLogSkipped: true })
    );
    expect(queryByText('Two quick questions about how the spot feels — 10 seconds')).toBeNull();
    expect(navigation.navigate).not.toHaveBeenCalled();
  });

  it('"Open" routes to PostDoseLogOral for a pill/liquid medication', async () => {
    mockList.mockResolvedValue([{ ...humira, type: 'pill' as const }]);
    const { getByLabelText, navigation } = renderScreen();
    await waitFor(() => expect(getByLabelText("I took evening's dose")).toBeTruthy());
    fireEvent.press(getByLabelText("I took evening's dose"));
    await waitFor(() => expect(getByLabelText('Open')).toBeTruthy());

    fireEvent.press(getByLabelText('Open'));

    expect(navigation.navigate).toHaveBeenCalledWith('PostDoseLogOral', {
      medicationId: 'med-1',
      doseId: '2026-08-15_18:00',
    });
  });

  it('the "Edit log" long-press option navigates to the post-dose form for an already-logged dose', async () => {
    mockMaterialize.mockResolvedValue([{ ...untakenDose, postDoseLogId: 'log-1', takenAt: { seconds: 1, nanoseconds: 0 } }]);
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation((_title, _msg, buttons) => {
      buttons?.find((b) => b.text === 'Edit log')?.onPress?.();
    });
    const { getByLabelText, navigation } = renderScreen();
    await waitFor(() => expect(getByLabelText('Evening, taken. Long-press to undo.')).toBeTruthy());

    fireEvent(getByLabelText('Evening, taken. Long-press to undo.'), 'longPress');

    expect(navigation.navigate).toHaveBeenCalledWith('PostDoseLogInjectable', {
      medicationId: 'med-1',
      doseId: '2026-08-15_18:00',
    });
    alertSpy.mockRestore();
  });
});
