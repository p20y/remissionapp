import { Alert } from 'react-native';
import { fireEvent, render, waitFor } from '@testing-library/react-native';

import { medicationRepo } from '../../../data/repos/medicationRepo';
import * as notifications from '../../../lib/notifications';
import MedicationForm from '../MedicationForm';

jest.mock('../../../data/repos/medicationRepo', () => ({
  medicationRepo: {
    get: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock('../../../lib/notifications', () => ({
  syncMedicationReminders: jest.fn().mockResolvedValue(undefined),
  cancelMedicationReminders: jest.fn().mockResolvedValue(undefined),
  requestNotificationPermission: jest.fn(),
  getNotificationPermissionStatus: jest.fn(),
}));

const mockGet = medicationRepo.get as jest.Mock;
const mockCreate = medicationRepo.create as jest.Mock;
const mockUpdate = medicationRepo.update as jest.Mock;
const mockDelete = medicationRepo.delete as jest.Mock;
const mockSyncReminders = notifications.syncMedicationReminders as jest.Mock;
const mockCancelReminders = notifications.cancelMedicationReminders as jest.Mock;
const mockRequestPermission = notifications.requestNotificationPermission as jest.Mock;
const mockGetPermissionStatus = notifications.getNotificationPermissionStatus as jest.Mock;

beforeEach(() => {
  mockGet.mockReset();
  mockCreate.mockReset().mockResolvedValue('new-id');
  mockUpdate.mockReset().mockResolvedValue(undefined);
  mockDelete.mockReset().mockResolvedValue(undefined);
  mockSyncReminders.mockReset().mockResolvedValue(undefined);
  mockCancelReminders.mockReset().mockResolvedValue(undefined);
  mockRequestPermission.mockReset().mockResolvedValue(true);
  mockGetPermissionStatus.mockReset().mockResolvedValue({ granted: true, canAskAgain: true });
});

function renderForm(medicationId?: string) {
  const onDone = jest.fn();
  const onCancel = jest.fn();
  const utils = render(<MedicationForm medicationId={medicationId} onDone={onDone} onCancel={onCancel} />);
  return { ...utils, onDone, onCancel };
}

describe('MedicationForm — add mode', () => {
  it('shows "Add medication" and no Delete button', () => {
    const { getByText, queryByLabelText } = renderForm();
    expect(getByText('Add medication')).toBeTruthy();
    expect(queryByLabelText('Delete medication')).toBeNull();
  });

  it('blocks save and shows an inline error when name is empty', () => {
    const { getByLabelText, getByText } = renderForm();
    fireEvent.press(getByLabelText('Add time'));
    fireEvent.press(getByLabelText('Confirm time'));

    fireEvent.press(getByLabelText('Save medication'));

    expect(getByText('Name is required.')).toBeTruthy();
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('blocks save and shows an inline error when a daily medication has no times', () => {
    const { getByLabelText, getByText } = renderForm();
    fireEvent.changeText(getByLabelText('Name'), 'Mesalamine');

    fireEvent.press(getByLabelText('Save medication'));

    expect(getByText('Add at least one time.')).toBeTruthy();
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('creates the medication and calls onDone on success', async () => {
    const { getByLabelText, onDone } = renderForm();
    fireEvent.changeText(getByLabelText('Name'), 'Mesalamine');
    fireEvent.changeText(getByLabelText('Dose'), '1.2 g');
    fireEvent.press(getByLabelText('Add time'));
    fireEvent.press(getByLabelText('Confirm time'));

    fireEvent.press(getByLabelText('Save medication'));

    await waitFor(() => expect(mockCreate).toHaveBeenCalledTimes(1));
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Mesalamine',
        dose: '1.2 g',
        type: 'pill',
        schedule: expect.objectContaining({ frequency: 'daily', times: ['08:00'] }),
      })
    );
    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1));
    expect(mockSyncReminders).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'new-id', name: 'Mesalamine', dose: '1.2 g' })
    );
  });

  it('still calls onDone when the reminder sync itself fails (a sync hiccup is not a save failure)', async () => {
    mockSyncReminders.mockRejectedValueOnce(new Error('permission check failed'));
    const { getByLabelText, onDone } = renderForm();
    fireEvent.changeText(getByLabelText('Name'), 'Mesalamine');
    fireEvent.press(getByLabelText('Add time'));
    fireEvent.press(getByLabelText('Confirm time'));

    fireEvent.press(getByLabelText('Save medication'));

    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1));
  });

  it('shows an inline error and Retry label when save fails, without calling onDone', async () => {
    mockCreate.mockRejectedValueOnce(new Error('offline'));
    const { getByLabelText, getByText, onDone } = renderForm();
    fireEvent.changeText(getByLabelText('Name'), 'Mesalamine');
    fireEvent.press(getByLabelText('Add time'));
    fireEvent.press(getByLabelText('Confirm time'));

    fireEvent.press(getByLabelText('Save medication'));

    await waitFor(() => expect(getByText('Could not save. Try again.')).toBeTruthy());
    expect(getByText('Retry')).toBeTruthy();
    expect(onDone).not.toHaveBeenCalled();
  });

  it('selecting Injectable reveals a cyclable "Next site" field', () => {
    const { getByLabelText, getByText } = renderForm();
    fireEvent.press(getByLabelText('Injectable'));

    expect(getByText('Left thigh')).toBeTruthy();
    fireEvent.press(getByLabelText('Next site: Left thigh. Tap to change.'));
    expect(getByText('Right thigh')).toBeTruthy();
  });

  it('does not require a time for every_n_days frequency', async () => {
    const { getByLabelText, onDone } = renderForm();
    fireEvent.changeText(getByLabelText('Name'), 'Humira');
    fireEvent.press(getByLabelText('Every N days'));

    fireEvent.press(getByLabelText('Save medication'));

    await waitFor(() => expect(mockCreate).toHaveBeenCalledTimes(1));
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({ schedule: expect.objectContaining({ frequency: 'every_n_days', everyNDays: 2 }) })
    );
    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1));
  });
});

describe('MedicationForm — edit mode', () => {
  const existing = {
    name: 'Humira',
    type: 'injectable' as const,
    dose: '40 mg',
    schedule: { frequency: 'every_n_days' as const, times: [], everyNDays: 14 },
    reminderEnabled: true,
    nextSite: 'left_thigh',
    createdAt: { seconds: 1_700_000_000, nanoseconds: 0 },
    updatedAt: { seconds: 1_700_000_000, nanoseconds: 0 },
  };

  it('loads and pre-fills the existing medication, and shows a Delete button', async () => {
    mockGet.mockResolvedValue(existing);
    const { getByLabelText, getByText } = renderForm('med-1');

    await waitFor(() => expect(getByLabelText('Name').props.value).toBe('Humira'));
    expect(getByLabelText('Dose').props.value).toBe('40 mg');
    expect(getByText('Edit medication')).toBeTruthy();
    expect(getByLabelText('Delete medication')).toBeTruthy();
  });

  it('saves via medicationRepo.update with the medication id', async () => {
    mockGet.mockResolvedValue(existing);
    const { getByLabelText, onDone } = renderForm('med-1');

    await waitFor(() => expect(getByLabelText('Name').props.value).toBe('Humira'));
    fireEvent.press(getByLabelText('Save medication'));

    await waitFor(() => expect(mockUpdate).toHaveBeenCalledWith('med-1', expect.objectContaining({ name: 'Humira' })));
    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1));
  });

  it('deleting asks for confirmation, then calls medicationRepo.delete and onDone', async () => {
    mockGet.mockResolvedValue(existing);
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation((_title, _msg, buttons) => {
      const del = buttons?.find((b) => b.text === 'Delete');
      del?.onPress?.();
    });
    const { getByLabelText, onDone } = renderForm('med-1');

    await waitFor(() => expect(getByLabelText('Name').props.value).toBe('Humira'));
    fireEvent.press(getByLabelText('Delete medication'));

    expect(alertSpy).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(mockDelete).toHaveBeenCalledWith('med-1'));
    await waitFor(() => expect(mockCancelReminders).toHaveBeenCalledWith('med-1'));
    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1));
    alertSpy.mockRestore();
  });

  it('cancelling the delete confirm does not call medicationRepo.delete', async () => {
    mockGet.mockResolvedValue(existing);
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const { getByLabelText } = renderForm('med-1');

    await waitFor(() => expect(getByLabelText('Name').props.value).toBe('Humira'));
    fireEvent.press(getByLabelText('Delete medication'));

    expect(mockDelete).not.toHaveBeenCalled();
    alertSpy.mockRestore();
  });
});

describe('MedicationForm — reminder permission flow', () => {
  it('turns Reminders on immediately when permission is already granted', async () => {
    mockGetPermissionStatus.mockResolvedValue({ granted: true, canAskAgain: true });
    const { getByLabelText, queryByLabelText } = renderForm();

    await waitFor(() => expect(mockGetPermissionStatus).toHaveBeenCalledTimes(1));
    fireEvent.press(getByLabelText('Reminders'));

    expect(getByLabelText('Reminders').props.accessibilityState.checked).toBe(true);
    expect(queryByLabelText('Allow notifications')).toBeNull();
  });

  it('shows the pre-permission explainer instead of enabling immediately when permission is undetermined', async () => {
    mockGetPermissionStatus.mockResolvedValue({ granted: false, canAskAgain: true });
    const { getByLabelText, getByText } = renderForm();

    await waitFor(() => expect(mockGetPermissionStatus).toHaveBeenCalledTimes(1));
    fireEvent.press(getByLabelText('Reminders'));

    expect(getByText('Turn on notifications so Remission can remind you when a dose is due.')).toBeTruthy();
    expect(getByLabelText('Allow notifications')).toBeTruthy();
  });

  it('tapping "Allow notifications" requests permission and enables reminders on success', async () => {
    mockGetPermissionStatus
      .mockResolvedValueOnce({ granted: false, canAskAgain: true }) // initial mount check
      .mockResolvedValueOnce({ granted: true, canAskAgain: true }); // re-checked after requesting
    mockRequestPermission.mockResolvedValue(true);
    const { getByLabelText, queryByLabelText, queryByText } = renderForm();

    await waitFor(() => expect(mockGetPermissionStatus).toHaveBeenCalledTimes(1));
    fireEvent.press(getByLabelText('Reminders'));
    fireEvent.press(getByLabelText('Allow notifications'));

    await waitFor(() => expect(mockRequestPermission).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(queryByLabelText('Allow notifications')).toBeNull());
    expect(getByLabelText('Reminders').props.accessibilityState.checked).toBe(true);
    expect(
      queryByText('Turn on notifications so Remission can remind you when a dose is due.')
    ).toBeNull();
  });

  it('shows the system-settings hint and blocks the toggle once permission is permanently denied', async () => {
    mockGetPermissionStatus.mockResolvedValue({ granted: false, canAskAgain: false });
    const { getByLabelText, getByText, queryByLabelText } = renderForm();

    await waitFor(() => expect(getByText('Notifications are off in system settings.')).toBeTruthy());
    fireEvent.press(getByLabelText('Reminders'));

    expect(queryByLabelText('Allow notifications')).toBeNull();
  });
});
