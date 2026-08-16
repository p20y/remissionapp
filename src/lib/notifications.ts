import * as Notifications from 'expo-notifications';

import { navigationRef } from '../app/navigationRef';
import type { Medication } from '../data/models/medication';

/** Only the fields reminder-scheduling actually needs — callers don't have to fabricate timestamps for a just-created record. */
export type ReminderMedication = Pick<Medication, 'name' | 'dose' | 'type' | 'schedule' | 'reminderEnabled'> & {
  id: string;
};

/**
 * The ONLY module allowed to call `expo-notifications` (BACKLOG ST-202
 * AC #1) — every other file that wants a local notification scheduled,
 * cancelled, or permission-checked goes through the exports here.
 *
 * Identifier scheme (what makes every scheduling call idempotent, AC #6):
 *   medication-{medId}-dose-{HHmm}    one per `schedule.times` entry
 *   medication-{medId}-fridge-{HHmm}  injectable-only, 30 min before that dose
 *   checkin-reminder                  the single daily check-in nudge
 * `syncMedicationReminders` always cancels every identifier under
 * `medication-{medId}-` before scheduling fresh ones, and
 * `scheduleCheckInReminder` always cancels `checkin-reminder` first — so
 * calling either twice in a row (or with a changed schedule) never leaves
 * stale or duplicate notifications behind. Deterministic identifiers are
 * used rather than relying on "same identifier re-schedules in place",
 * since that behavior isn't guaranteed the same way on iOS vs. Android.
 */

const CHECKIN_IDENTIFIER = 'checkin-reminder';

function medicationPrefix(medId: string): string {
  return `medication-${medId}-`;
}

function doseIdentifier(medId: string, time: string): string {
  return `${medicationPrefix(medId)}dose-${time.replace(':', '')}`;
}

function fridgeIdentifier(medId: string, time: string): string {
  return `${medicationPrefix(medId)}fridge-${time.replace(':', '')}`;
}

interface HourMinute {
  hour: number;
  minute: number;
}

function parseTime(hhmm: string): HourMinute {
  const [hour, minute] = hhmm.split(':').map(Number);
  return { hour, minute };
}

function timeMinusMinutes(hhmm: string, delta: number): HourMinute {
  const { hour, minute } = parseTime(hhmm);
  const total = ((hour * 60 + minute - delta) % (24 * 60) + 24 * 60) % (24 * 60);
  return { hour: Math.floor(total / 60), minute: total % 60 };
}

function dailyTrigger(time: HourMinute): Notifications.NotificationTriggerInput {
  return { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: time.hour, minute: time.minute };
}

export interface NotificationPermissionStatus {
  granted: boolean;
  /** False once the user has denied and the OS won't show its own prompt again — the UI's cue to show the "notifications off in system settings" hint instead of an in-app "Allow" button. */
  canAskAgain: boolean;
}

/** Current permission state — never prompts. */
export async function getNotificationPermissionStatus(): Promise<NotificationPermissionStatus> {
  const settings = await Notifications.getPermissionsAsync();
  return { granted: settings.granted, canAskAgain: settings.canAskAgain };
}

/** True once the user has granted notification permission — never prompts. */
export async function getNotificationPermissionGranted(): Promise<boolean> {
  const settings = await Notifications.getPermissionsAsync();
  return settings.granted;
}

/**
 * Prompts for permission if not already determined (AC #2's "requested
 * lazily on first reminder enablement" — the UI decides *when* to call
 * this; it never happens implicitly on app start). Returns whether
 * permission ended up granted, so the caller can degrade gracefully
 * (revert the toggle, show the "notifications off in system settings"
 * hint) on denial.
 */
export async function requestNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

/** Cancels every notification currently scheduled for this medication (dose + fridge-prep), regardless of what its schedule used to look like. */
export async function cancelMedicationReminders(medId: string): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const prefix = medicationPrefix(medId);
  const mine = scheduled.filter((n) => n.identifier.startsWith(prefix));
  await Promise.all(mine.map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));
}

/**
 * Marking a dose taken should clear that occurrence's "pending reminder"
 * (BACKLOG ST-203 AC #5). Dose reminders are *repeating* daily triggers
 * (ST-202), not one-shot per-occurrence notifications, so there's no
 * single future occurrence to cancel without also killing tomorrow's —
 * this instead dismisses any already-*delivered* notification for the
 * medication currently sitting in the notification tray, which is the
 * "pending" (unacknowledged) reminder from the user's point of view.
 * Future recurring fires are untouched.
 */
export async function dismissPresentedMedicationNotifications(medId: string): Promise<void> {
  const presented = await Notifications.getPresentedNotificationsAsync();
  const prefix = medicationPrefix(medId);
  const mine = presented.filter((n) => n.request.identifier.startsWith(prefix));
  await Promise.all(mine.map((n) => Notifications.dismissNotificationAsync(n.request.identifier)));
}

/**
 * Schedules one repeating-daily notification per `schedule.times` entry
 * (AC #3), plus — for injectables — a "take it out of the fridge" nudge 30
 * minutes before each dose time (AC #5, same system, no separate
 * scheduling path). Always cancels this medication's existing reminders
 * first, so it's safe to call after every create/edit, and schedules
 * nothing (net of cancelling any stale ones) when `reminderEnabled` is
 * false or notification permission isn't granted.
 */
export async function syncMedicationReminders(med: ReminderMedication): Promise<void> {
  await cancelMedicationReminders(med.id);

  if (!med.reminderEnabled) return;
  if (!(await getNotificationPermissionGranted())) return;

  await Promise.all(
    med.schedule.times.map(async (time) => {
      await Notifications.scheduleNotificationAsync({
        identifier: doseIdentifier(med.id, time),
        content: {
          title: `Time for ${med.name}`,
          body: med.dose || undefined,
          data: { screen: 'Medications', medicationId: med.id },
        },
        trigger: dailyTrigger(parseTime(time)),
      });

      if (med.type === 'injectable') {
        await Notifications.scheduleNotificationAsync({
          identifier: fridgeIdentifier(med.id, time),
          content: {
            title: `Take ${med.name} out of the fridge`,
            data: { screen: 'Medications', medicationId: med.id },
          },
          trigger: dailyTrigger(timeMinusMinutes(time, 30)),
        });
      }
    })
  );
}

/** Schedules the single daily check-in reminder, or cancels it when `time` is null. */
export async function scheduleCheckInReminder(time: string | null): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(CHECKIN_IDENTIFIER);

  if (!time) return;
  if (!(await getNotificationPermissionGranted())) return;

  await Notifications.scheduleNotificationAsync({
    identifier: CHECKIN_IDENTIFIER,
    content: {
      title: 'Daily check-in',
      body: "Log today's symptoms — it only takes a minute.",
      data: { screen: 'CheckIn' },
    },
    trigger: dailyTrigger(parseTime(time)),
  });
}

export interface ScheduledNotificationSummary {
  identifier: string;
  title: string | null | undefined;
  trigger: Notifications.NotificationTrigger | null;
}

/** For the dev-only notifications debug screen (AC #3) — keeps that screen from having to import expo-notifications itself. */
export async function listScheduledNotificationsForDebug(): Promise<ScheduledNotificationSummary[]> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  return scheduled.map((n) => ({
    identifier: n.identifier,
    title: n.content.title,
    trigger: n.trigger,
  }));
}

/**
 * Sets the foreground-display handler and wires notification taps to
 * navigation (AC #4 — a medication notification opens the Medications
 * screen). Call once, near app startup. Returns a cleanup function.
 */
export function initNotificationHandling(): () => void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });

  const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
    const data = response.notification.request.content.data as { screen?: string } | undefined;
    if (data?.screen === 'Medications' && navigationRef.isReady()) {
      navigationRef.navigate('Main', { screen: 'More', params: { screen: 'Medications' } });
    }
  });

  return () => subscription.remove();
}
