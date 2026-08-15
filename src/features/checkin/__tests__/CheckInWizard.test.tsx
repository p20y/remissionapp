import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';

import { checkInRepo } from '../../../data/repos/checkInRepo';
import { CheckInProvider } from '../CheckInContext';
import CheckInWizard from '../CheckInWizard';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

function renderWizard(props: { isFlare?: boolean; isTeen?: boolean; date?: string } = {}) {
  const { isFlare = false, isTeen = false, date = '2026-08-14' } = props;
  const onClose = jest.fn();
  const utils = render(
    <CheckInProvider date={date} isFlare={isFlare} isTeen={isTeen}>
      <CheckInWizard onClose={onClose} />
    </CheckInProvider>
  );
  return { ...utils, onClose };
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.mocked(checkInRepo.upsertByDate).mockReset().mockResolvedValue('checkin-id');
  jest.mocked(checkInRepo.getByDate).mockReset().mockResolvedValue(null);
});

describe('CheckInWizard', () => {
  it('shows "1 of 4" for a non-teen account and "1 of 5" for a teen account', async () => {
    const nonTeen = renderWizard({ isTeen: false });
    await waitFor(() => expect(nonTeen.getByText('1 of 4')).toBeTruthy());

    const teen = renderWizard({ isTeen: true, date: '2026-08-15' });
    await waitFor(() => expect(teen.getByText('1 of 5')).toBeTruthy());
  });

  it('Next advances the step counter and title', async () => {
    const { getByText, getByLabelText } = renderWizard();
    await waitFor(() => expect(getByText('1 of 4')).toBeTruthy());
    expect(getByText('Pain')).toBeTruthy();

    fireEvent.press(getByLabelText('Next'));

    expect(getByText('2 of 4')).toBeTruthy();
    expect(getByText('Bathroom & stool')).toBeTruthy();
  });

  it('the last step shows a Save button instead of Next', async () => {
    const { getByText, getByLabelText, queryByLabelText } = renderWizard();
    await waitFor(() => expect(getByText('1 of 4')).toBeTruthy());

    fireEvent.press(getByLabelText('Next')); // 2 of 4
    fireEvent.press(getByLabelText('Next')); // 3 of 4
    fireEvent.press(getByLabelText('Next')); // 4 of 4 (wrapup, last)

    expect(getByText('4 of 4')).toBeTruthy();
    expect(getByLabelText('Save Check-in')).toBeTruthy();
    expect(queryByLabelText('Next')).toBeNull();
  });

  it('shows the flare badge only when isFlare is true', async () => {
    const flare = renderWizard({ isFlare: true });
    await waitFor(() => expect(flare.getByText('Flare')).toBeTruthy());

    const neutral = renderWizard({ isFlare: false, date: '2026-08-16' });
    await waitFor(() => expect(neutral.getByText('1 of 4')).toBeTruthy());
    expect(neutral.queryByText('Flare')).toBeNull();
  });

  it('pressing Back on the first step opens the close-confirm prompt instead of navigating', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const { getByLabelText, getByText, onClose } = renderWizard();
    await waitFor(() => expect(getByText('1 of 4')).toBeTruthy());

    fireEvent.press(getByLabelText('Close'));

    expect(alertSpy).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
    alertSpy.mockRestore();
  });

  it('choosing "Save for later" in the close-confirm calls onClose without discarding', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation((_title, _msg, buttons) => {
      const saveForLater = buttons?.find((b) => b.text === 'Save for later');
      saveForLater?.onPress?.();
    });
    const { getByLabelText, getByText, onClose } = renderWizard();
    await waitFor(() => expect(getByText('1 of 4')).toBeTruthy());

    fireEvent.press(getByLabelText('Close check-in'));

    expect(onClose).toHaveBeenCalledTimes(1);
    alertSpy.mockRestore();
  });

  it('choosing "Discard" in the close-confirm clears the draft and calls onClose', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation((_title, _msg, buttons) => {
      const discard = buttons?.find((b) => b.text === 'Discard');
      discard?.onPress?.();
    });
    const { getByLabelText, getByText, onClose } = renderWizard({ date: '2026-08-17' });
    await waitFor(() => expect(getByText('1 of 4')).toBeTruthy());

    fireEvent.press(getByLabelText('Close check-in'));

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    expect(await AsyncStorage.getItem('checkin-draft-2026-08-17')).toBeNull();
    alertSpy.mockRestore();
  });

  it('shows ScrollHint once measured content height exceeds the scroll area, not before', async () => {
    const { getByTestId, getByText, queryByText } = renderWizard();
    await waitFor(() => expect(getByText('1 of 4')).toBeTruthy());

    fireEvent(getByTestId('checkin-scroll-area'), 'layout', { nativeEvent: { layout: { height: 500 } } });
    fireEvent(getByTestId('checkin-scroll-view'), 'contentSizeChange', 320, 400);
    expect(queryByText('SCROLLS ↓')).toBeNull();

    fireEvent(getByTestId('checkin-scroll-view'), 'contentSizeChange', 320, 900);
    expect(getByText('SCROLLS ↓')).toBeTruthy();
  });

  it('Save Check-in writes via upsertByDate, shows a toast, and closes', async () => {
    const { getByLabelText, getByText, onClose } = renderWizard({ date: '2026-08-18' });
    await waitFor(() => expect(getByText('1 of 4')).toBeTruthy());
    fireEvent.press(getByLabelText('Next'));
    fireEvent.press(getByLabelText('Next'));
    fireEvent.press(getByLabelText('Next'));

    fireEvent.press(getByLabelText('Save Check-in'));

    await waitFor(() => expect(checkInRepo.upsertByDate).toHaveBeenCalledTimes(1));
    const payload = jest.mocked(checkInRepo.upsertByDate).mock.calls[0][0];
    expect(payload.date).toBe('2026-08-18');
    expect(payload.dayStatus).toBe('good');
    expect(getByText('Logged. Nice work.')).toBeTruthy();
    expect(
      getByText("This log is for your personal tracking. Share it with your healthcare team — it's not medical advice.")
    ).toBeTruthy();
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1), { timeout: 2000 });
    expect(await AsyncStorage.getItem('checkin-draft-2026-08-18')).toBeNull();
  });

  it('a failed save keeps the wizard open with Retry', async () => {
    jest.mocked(checkInRepo.upsertByDate).mockRejectedValueOnce(new Error('offline'));
    const { getByLabelText, getByText, onClose } = renderWizard({ date: '2026-08-19' });
    await waitFor(() => expect(getByText('1 of 4')).toBeTruthy());
    fireEvent.press(getByLabelText('Next'));
    fireEvent.press(getByLabelText('Next'));
    fireEvent.press(getByLabelText('Next'));

    fireEvent.press(getByLabelText('Save Check-in'));

    await waitFor(() => expect(getByText('Could not save. Try again.')).toBeTruthy());
    expect(getByLabelText('Save Check-in')).toBeTruthy();
    expect(getByText('Retry')).toBeTruthy();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('a flare check-in saves with dayStatus flare', async () => {
    const { getByLabelText, getByText } = renderWizard({ date: '2026-08-22', isFlare: true });
    await waitFor(() => expect(getByText('1 of 4')).toBeTruthy());
    fireEvent.press(getByLabelText('Next'));
    fireEvent.press(getByLabelText('Next'));
    fireEvent.press(getByLabelText('Next'));

    fireEvent.press(getByLabelText('Save Check-in'));

    await waitFor(() => expect(checkInRepo.upsertByDate).toHaveBeenCalledTimes(1));
    expect(jest.mocked(checkInRepo.upsertByDate).mock.calls[0][0].dayStatus).toBe('flare');
    expect(jest.mocked(checkInRepo.upsertByDate).mock.calls[0][0].isFlare).toBe(true);
  });
});
