import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { type SegOption, Card, ScreenHeader, Seg, SwitchRow, TextField } from '../../components';
import { medicationRepo } from '../../data/repos/medicationRepo';
import type { MedicationType } from '../../data/models/medication';
import {
  type NotificationPermissionStatus,
  cancelMedicationReminders,
  getNotificationPermissionStatus,
  requestNotificationPermission,
  syncMedicationReminders,
} from '../../lib/notifications';
import { useTheme } from '../../theme';
import { injectionSiteLabel, nextInjectionSite } from './injectionSites';
import {
  type MedicationDraft,
  createDefaultDraft,
  draftToMedicationWrite,
  medicationToDraft,
  validateMedicationDraft,
} from './MedicationDraft';
import { ScheduleBuilder } from './ScheduleBuilder';

const TYPE_OPTIONS: SegOption<MedicationType>[] = [
  { value: 'pill', label: 'Pill' },
  { value: 'liquid', label: 'Liquid' },
  { value: 'biologic', label: 'Biologic' },
  { value: 'infusion', label: 'Infusion' },
  { value: 'injectable', label: 'Injectable' },
];

export interface MedicationFormProps {
  /** Absent for "add"; set for "edit". */
  medicationId?: string;
  onDone: () => void;
  onCancel: () => void;
}

/** Add/edit medication form (BACKLOG ST-201 AC #2-#5). */
export default function MedicationForm({ medicationId, onDone, onCancel }: MedicationFormProps) {
  const theme = useTheme();
  const isEdit = !!medicationId;

  const [draft, setDraft] = useState<MedicationDraft>(createDefaultDraft);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; times?: string }>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [permission, setPermission] = useState<NotificationPermissionStatus | null>(null);
  const [showPermissionExplainer, setShowPermissionExplainer] = useState(false);

  useEffect(() => {
    if (!medicationId) return;
    let cancelled = false;
    medicationRepo
      .get(medicationId)
      .then((record) => {
        if (!cancelled && record) setDraft(medicationToDraft(record));
      })
      .catch((error) => console.warn('[medications] failed to load medication:', error))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [medicationId]);

  useEffect(() => {
    let cancelled = false;
    getNotificationPermissionStatus()
      .then((status) => {
        if (!cancelled) setPermission(status);
      })
      .catch((error) => console.warn('[medications] failed to read notification permission:', error));
    return () => {
      cancelled = true;
    };
  }, []);

  function handleTypeChange(type: MedicationType) {
    setDraft((prev) => ({
      ...prev,
      type,
      nextSite: type === 'injectable' ? (prev.nextSite ?? nextInjectionSite(undefined)) : prev.nextSite,
    }));
  }

  function handleSave() {
    const validationErrors = validateMedicationDraft(draft);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSaveError(null);
    setSaving(true);
    const write = draftToMedicationWrite(draft);
    const promise = isEdit ? medicationRepo.update(medicationId, write) : medicationRepo.create(write);
    promise
      .then(async (result) => {
        const id = isEdit ? medicationId! : (result as string);
        // A reminder-sync hiccup shouldn't block "your medication was
        // saved" — it's logged, not surfaced as a save failure.
        try {
          await syncMedicationReminders({ id, ...write });
        } catch (error) {
          console.warn('[medications] failed to sync reminders:', error);
        }
        onDone();
      })
      .catch(() => setSaveError('Could not save. Try again.'))
      .finally(() => setSaving(false));
  }

  function handleDeleteRequest() {
    if (!medicationId) return;
    Alert.alert('Delete this medication?', 'This removes it and its dose history. This can’t be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          setSaving(true);
          medicationRepo
            .delete(medicationId)
            .then(async () => {
              try {
                await cancelMedicationReminders(medicationId);
              } catch (error) {
                console.warn('[medications] failed to cancel reminders:', error);
              }
              onDone();
            })
            .catch(() => setSaveError('Could not delete. Try again.'))
            .finally(() => setSaving(false));
        },
      },
    ]);
  }

  function handleReminderToggle(next: boolean) {
    if (!next) {
      setDraft((prev) => ({ ...prev, reminderEnabled: false }));
      return;
    }
    if (permission?.granted) {
      setDraft((prev) => ({ ...prev, reminderEnabled: true }));
      return;
    }
    if (permission && !permission.canAskAgain) {
      // Already denied at the OS level — no in-app prompt will help; the hint below covers this.
      return;
    }
    setShowPermissionExplainer(true);
  }

  function handleAllowNotifications() {
    requestNotificationPermission()
      .then(async (granted) => {
        setPermission(await getNotificationPermissionStatus());
        setShowPermissionExplainer(false);
        if (granted) {
          setDraft((prev) => ({ ...prev, reminderEnabled: true }));
        }
      })
      .catch((error) => console.warn('[medications] failed to request notification permission:', error));
  }

  if (loading) {
    return (
      <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]} edges={['top', 'bottom']}>
        <View accessibilityLabel="Loading medication" style={styles.loading} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title={isEdit ? 'Edit medication' : 'Add medication'} onBack={onCancel} backLabel="Cancel" />

        <View style={styles.field}>
          <Text style={[theme.type.label, { color: theme.colors.sub }]}>Name</Text>
          <TextField
            value={draft.name}
            onChangeText={(name) => setDraft((prev) => ({ ...prev, name }))}
            placeholder="e.g. Humira"
            accessibilityLabel="Name"
          />
          {errors.name ? <Text style={[theme.type.sub, { color: theme.colors.flare }]}>{errors.name}</Text> : null}
        </View>

        <View style={styles.field}>
          <Text style={[theme.type.label, { color: theme.colors.sub }]}>Type</Text>
          <Seg options={TYPE_OPTIONS} value={draft.type} onChange={handleTypeChange} accessibilityLabel="Type" />
        </View>

        <View style={styles.field}>
          <Text style={[theme.type.label, { color: theme.colors.sub }]}>Dose</Text>
          <TextField
            value={draft.dose}
            onChangeText={(dose) => setDraft((prev) => ({ ...prev, dose }))}
            placeholder="e.g. 40 mg"
            accessibilityLabel="Dose"
          />
        </View>

        <ScheduleBuilder
          frequency={draft.frequency}
          everyNDays={draft.everyNDays}
          times={draft.times}
          onChangeFrequency={(frequency) => setDraft((prev) => ({ ...prev, frequency }))}
          onChangeEveryNDays={(everyNDays) => setDraft((prev) => ({ ...prev, everyNDays }))}
          onChangeTimes={(times) => setDraft((prev) => ({ ...prev, times }))}
          timesError={errors.times}
        />

        <View style={styles.field}>
          <SwitchRow label="Reminders" value={draft.reminderEnabled} onChange={handleReminderToggle} showDivider={false} />

          {showPermissionExplainer ? (
            <Card tone="primary" style={styles.explainerCard}>
              <Text style={[theme.type.sub, { color: theme.colors.primary }]}>
                Turn on notifications so Remission can remind you when a dose is due.
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Allow notifications"
                onPress={handleAllowNotifications}
                hitSlop={4}
              >
                <Text style={[theme.type.sub, { color: theme.colors.primary, fontWeight: '700' }]}>
                  Allow notifications
                </Text>
              </Pressable>
            </Card>
          ) : null}

          {permission && !permission.granted && !permission.canAskAgain ? (
            <Text style={[theme.type.sub, { color: theme.colors.sub }]}>
              Notifications are off in system settings.
            </Text>
          ) : null}
        </View>

        {draft.type === 'injectable' ? (
          <View style={styles.field}>
            <Text style={[theme.type.label, { color: theme.colors.sub }]}>Next site</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Next site: ${injectionSiteLabel(draft.nextSite ?? '')}. Tap to change.`}
              onPress={() => setDraft((prev) => ({ ...prev, nextSite: nextInjectionSite(prev.nextSite) }))}
            >
              <Card style={styles.siteCard}>
                <Text style={[theme.type.body, { color: theme.colors.ink }]}>
                  {injectionSiteLabel(draft.nextSite ?? '')}
                </Text>
                <Text style={[theme.type.sub, { color: theme.colors.primary }]}>Tap to cycle ›</Text>
              </Card>
            </Pressable>
          </View>
        ) : null}

        {saveError ? (
          <Card tone="flare">
            <Text style={[theme.type.sub, { color: theme.colors.flare, textAlign: 'center' }]}>{saveError}</Text>
          </Card>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Save medication"
          accessibilityState={{ disabled: saving }}
          disabled={saving}
          onPress={handleSave}
          style={[styles.saveButton, { backgroundColor: theme.colors.good, opacity: saving ? 0.7 : 1 }]}
        >
          <Text style={styles.saveButtonLabel}>{saving ? 'Saving…' : saveError ? 'Retry' : 'Save'}</Text>
        </Pressable>

        {isEdit ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Delete medication" onPress={handleDeleteRequest} hitSlop={8}>
            <Text style={[styles.deleteLabel, { color: theme.colors.flare }]}>Delete medication</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  loading: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: 16,
    gap: 14,
  },
  field: {
    gap: 6,
  },
  siteCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  explainerCard: {
    gap: 8,
  },
  saveButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 18,
  },
  saveButtonLabel: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  deleteLabel: {
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 13.5,
    paddingVertical: 8,
  },
});
