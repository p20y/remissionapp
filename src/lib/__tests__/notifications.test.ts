import * as Notifications from 'expo-notifications';

import { navigationRef } from '../../app/navigationRef';
import {
  cancelMedicationReminders,
  dismissPresentedMedicationNotifications,
  getNotificationPermissionStatus,
  initNotificationHandling,
  requestNotificationPermission,
  scheduleCheckInReminder,
  syncMedicationReminders,
} from '../notifications';

jest.mock('expo-notifications', () => ({
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  getAllScheduledNotificationsAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  getPresentedNotificationsAsync: jest.fn(),
  dismissNotificationAsync: jest.fn(),
  setNotificationHandler: jest.fn(),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
}));

jest.mock('../../app/navigationRef', () => ({
  navigationRef: { isReady: jest.fn(), navigate: jest.fn() },
}));

const mockGetPermissions = Notifications.getPermissionsAsync as jest.Mock;
const mockRequestPermissions = Notifications.requestPermissionsAsync as jest.Mock;
const mockGetAllScheduled = Notifications.getAllScheduledNotificationsAsync as jest.Mock;
const mockCancel = Notifications.cancelScheduledNotificationAsync as jest.Mock;
const mockSchedule = Notifications.scheduleNotificationAsync as jest.Mock;
const mockGetPresented = Notifications.getPresentedNotificationsAsync as jest.Mock;
const mockDismiss = Notifications.dismissNotificationAsync as jest.Mock;
const mockAddResponseListener = Notifications.addNotificationResponseReceivedListener as jest.Mock;

const humira = {
  id: 'med-1',
  name: 'Humira',
  dose: '40 mg',
  type: 'injectable' as const,
  schedule: { frequency: 'every_n_days' as const, times: ['18:00'], everyNDays: 14 },
  reminderEnabled: true,
};

beforeEach(() => {
  mockGetPermissions.mockReset().mockResolvedValue({ granted: true, canAskAgain: true });
  mockRequestPermissions.mockReset().mockResolvedValue({ granted: true, canAskAgain: true });
  mockGetAllScheduled.mockReset().mockResolvedValue([]);
  mockCancel.mockReset().mockResolvedValue(undefined);
  mockSchedule.mockReset().mockResolvedValue('id');
  mockGetPresented.mockReset().mockResolvedValue([]);
  mockDismiss.mockReset().mockResolvedValue(undefined);
  mockAddResponseListener.mockReset().mockReturnValue({ remove: jest.fn() });
  (navigationRef.isReady as jest.Mock).mockReset();
  (navigationRef.navigate as jest.Mock).mockReset();
});

describe('cancelMedicationReminders', () => {
  it('cancels only notifications whose identifier belongs to this medication', async () => {
    mockGetAllScheduled.mockResolvedValue([
      { identifier: 'medication-med-1-dose-1800' },
      { identifier: 'medication-med-1-fridge-1730' },
      { identifier: 'medication-med-2-dose-0800' },
      { identifier: 'checkin-reminder' },
    ]);

    await cancelMedicationReminders('med-1');

    expect(mockCancel).toHaveBeenCalledTimes(2);
    expect(mockCancel).toHaveBeenCalledWith('medication-med-1-dose-1800');
    expect(mockCancel).toHaveBeenCalledWith('medication-med-1-fridge-1730');
  });
});

describe('dismissPresentedMedicationNotifications', () => {
  it('dismisses only currently-presented notifications belonging to this medication', async () => {
    mockGetPresented.mockResolvedValue([
      { request: { identifier: 'medication-med-1-dose-0800' } },
      { request: { identifier: 'medication-med-2-dose-0800' } },
      { request: { identifier: 'checkin-reminder' } },
    ]);

    await dismissPresentedMedicationNotifications('med-1');

    expect(mockDismiss).toHaveBeenCalledTimes(1);
    expect(mockDismiss).toHaveBeenCalledWith('medication-med-1-dose-0800');
  });

  it('does nothing when nothing is currently presented', async () => {
    mockGetPresented.mockResolvedValue([]);
    await dismissPresentedMedicationNotifications('med-1');
    expect(mockDismiss).not.toHaveBeenCalled();
  });
});

describe('syncMedicationReminders', () => {
  it('cancels existing reminders first, then schedules one per time plus a fridge-prep for injectables', async () => {
    await syncMedicationReminders(humira);

    expect(mockGetAllScheduled).toHaveBeenCalledTimes(1); // via cancelMedicationReminders
    expect(mockSchedule).toHaveBeenCalledTimes(2);
    expect(mockSchedule).toHaveBeenCalledWith(
      expect.objectContaining({
        identifier: 'medication-med-1-dose-1800',
        content: expect.objectContaining({ title: 'Time for Humira', body: '40 mg' }),
        trigger: { type: 'daily', hour: 18, minute: 0 },
      })
    );
    expect(mockSchedule).toHaveBeenCalledWith(
      expect.objectContaining({
        // Keyed by the dose time (not the shifted prep time) so it stays
        // stable/idempotent across syncs — the trigger itself fires 30
        // minutes earlier.
        identifier: 'medication-med-1-fridge-1800',
        content: expect.objectContaining({ title: 'Take Humira out of the fridge' }),
        trigger: { type: 'daily', hour: 17, minute: 30 },
      })
    );
  });

  it('does not schedule a fridge-prep notification for non-injectable medications', async () => {
    await syncMedicationReminders({ ...humira, type: 'pill', schedule: { frequency: 'daily', times: ['08:00'] } });

    expect(mockSchedule).toHaveBeenCalledTimes(1);
    expect(mockSchedule).toHaveBeenCalledWith(expect.objectContaining({ identifier: 'medication-med-1-dose-0800' }));
  });

  it('schedules nothing when reminderEnabled is false, but still cancels stale ones', async () => {
    await syncMedicationReminders({ ...humira, reminderEnabled: false });

    expect(mockGetAllScheduled).toHaveBeenCalledTimes(1);
    expect(mockSchedule).not.toHaveBeenCalled();
  });

  it('schedules nothing when permission is not granted', async () => {
    mockGetPermissions.mockResolvedValue({ granted: false, canAskAgain: true });

    await syncMedicationReminders(humira);

    expect(mockSchedule).not.toHaveBeenCalled();
  });

  it('is idempotent: calling it twice does not accumulate duplicates', async () => {
    // Simulate the second call seeing what the first call scheduled.
    mockGetAllScheduled.mockResolvedValueOnce([]).mockResolvedValueOnce([
      { identifier: 'medication-med-1-dose-1800' },
      { identifier: 'medication-med-1-fridge-1730' },
    ]);

    await syncMedicationReminders(humira);
    await syncMedicationReminders(humira);

    // Second call cancels the 2 it finds, then schedules 2 fresh — never a growing count.
    expect(mockCancel).toHaveBeenCalledTimes(2);
    expect(mockSchedule).toHaveBeenCalledTimes(4); // 2 per call, 2 calls
  });
});

describe('scheduleCheckInReminder', () => {
  it('cancels the fixed identifier then schedules a new one when given a time', async () => {
    await scheduleCheckInReminder('08:30');

    expect(mockCancel).toHaveBeenCalledWith('checkin-reminder');
    expect(mockSchedule).toHaveBeenCalledWith(
      expect.objectContaining({ identifier: 'checkin-reminder', trigger: { type: 'daily', hour: 8, minute: 30 } })
    );
  });

  it('only cancels, and schedules nothing, when time is null', async () => {
    await scheduleCheckInReminder(null);

    expect(mockCancel).toHaveBeenCalledWith('checkin-reminder');
    expect(mockSchedule).not.toHaveBeenCalled();
  });
});

describe('requestNotificationPermission', () => {
  it('returns true without prompting when already granted', async () => {
    mockGetPermissions.mockResolvedValue({ granted: true, canAskAgain: true });
    expect(await requestNotificationPermission()).toBe(true);
    expect(mockRequestPermissions).not.toHaveBeenCalled();
  });

  it('prompts and returns the result when not yet granted', async () => {
    mockGetPermissions.mockResolvedValue({ granted: false, canAskAgain: true });
    mockRequestPermissions.mockResolvedValue({ granted: false, canAskAgain: false });

    expect(await requestNotificationPermission()).toBe(false);
    expect(mockRequestPermissions).toHaveBeenCalledTimes(1);
  });
});

describe('getNotificationPermissionStatus', () => {
  it('returns granted and canAskAgain from the underlying settings', async () => {
    mockGetPermissions.mockResolvedValue({ granted: false, canAskAgain: false });
    expect(await getNotificationPermissionStatus()).toEqual({ granted: false, canAskAgain: false });
  });
});

describe('initNotificationHandling', () => {
  it('navigates to Medications when a medication notification is tapped', () => {
    (navigationRef.isReady as jest.Mock).mockReturnValue(true);
    initNotificationHandling();

    const listener = mockAddResponseListener.mock.calls[0][0];
    listener({ notification: { request: { content: { data: { screen: 'Medications', medicationId: 'med-1' } } } } });

    expect(navigationRef.navigate).toHaveBeenCalledWith('Main', { screen: 'More', params: { screen: 'Medications' } });
  });

  it('does not navigate for notifications without a Medications screen tag', () => {
    (navigationRef.isReady as jest.Mock).mockReturnValue(true);
    initNotificationHandling();

    const listener = mockAddResponseListener.mock.calls[0][0];
    listener({ notification: { request: { content: { data: { screen: 'CheckIn' } } } } });

    expect(navigationRef.navigate).not.toHaveBeenCalled();
  });

  it('returns a cleanup function that removes the listener', () => {
    const remove = jest.fn();
    mockAddResponseListener.mockReturnValue({ remove });

    const cleanup = initNotificationHandling();
    cleanup();

    expect(remove).toHaveBeenCalledTimes(1);
  });
});
