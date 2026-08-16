import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card, ChipRow, ScreenHeader, Slider010, TextField } from '../../components';
import { medicationRepo } from '../../data/repos/medicationRepo';
import { useTheme } from '../../theme';
import { INJECTION_SITES, nextInjectionSite } from './injectionSites';
import { OTHER_REACTION_VALUE, REACTION_OPTIONS } from './postDoseReactions';
import { pickPostDosePhoto } from './postDosePhoto';

type PhotoState =
  | { status: 'idle' }
  | { status: 'uploading'; uri: string }
  | { status: 'uploaded'; uri: string; path: string }
  | { status: 'failed'; uri: string };

export interface PostDoseLogInjectableFormProps {
  medicationId: string;
  doseId: string;
  onDone: () => void;
  onCancel: () => void;
}

/**
 * Screen 13 — the injectable post-dose form (BACKLOG ST-204 AC #2-#5).
 * A dose has at most one post-dose log: if this dose's `postDoseLogId` is
 * already set, the existing log is loaded and Save updates it in place
 * (and skips re-advancing `nextSite`, which only ever happens once, at
 * creation) — added alongside ST-205's oral form, since a dose row's
 * "Edit log" long-press can reach either form depending on medication type.
 */
export default function PostDoseLogInjectableForm({
  medicationId,
  doseId,
  onDone,
  onCancel,
}: PostDoseLogInjectableFormProps) {
  const theme = useTheme();
  const [logId, setLogId] = useState<string | null>(null);
  const [existingLogId, setExistingLogId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [medicationName, setMedicationName] = useState('');
  const [site, setSite] = useState(INJECTION_SITES[0].value);
  const [painAtSite, setPainAtSite] = useState(0);
  const [reactions, setReactions] = useState<string[]>([]);
  const [otherText, setOtherText] = useState('');
  const [durationText, setDurationText] = useState('');
  const [photo, setPhoto] = useState<PhotoState>({ status: 'idle' });
  const [existingPhotoPath, setExistingPhotoPath] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([medicationRepo.get(medicationId), medicationRepo.getDose(medicationId, doseId)])
      .then(async ([med, dose]) => {
        if (cancelled) return;
        if (med) {
          setMedicationName(med.name);
          setSite(med.nextSite ?? INJECTION_SITES[0].value);
        }
        if (dose?.postDoseLogId) {
          const existing = await medicationRepo.getPostDoseLog(medicationId, dose.postDoseLogId);
          if (cancelled || !existing?.injectable) return;
          setExistingLogId(dose.postDoseLogId);
          setLogId(dose.postDoseLogId);
          setSite(existing.injectable.location);
          setPainAtSite(existing.injectable.painAtSite);
          setReactions(existing.injectable.reactions);
          setOtherText(existing.injectable.otherText ?? '');
          setDurationText(existing.injectable.durationText ?? '');
          if (existing.injectable.photoPath) setExistingPhotoPath(existing.injectable.photoPath);
        } else {
          setLogId(medicationRepo.newPostDoseLogId(medicationId));
        }
      })
      .catch((error) => console.warn('[post-dose] failed to load:', error))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [medicationId, doseId]);

  function handleReactionsChange(next: string[]) {
    setReactions(next);
    if (!next.includes(OTHER_REACTION_VALUE)) setOtherText('');
  }

  async function uploadPickedPhoto(uri: string) {
    if (!logId) return;
    setPhoto({ status: 'uploading', uri });
    try {
      const path = await medicationRepo.uploadPostDoseLogPhoto(logId, uri);
      setExistingPhotoPath(null);
      setPhoto({ status: 'uploaded', uri, path });
    } catch (error) {
      console.warn('[post-dose] photo upload failed:', error);
      setPhoto({ status: 'failed', uri });
    }
  }

  async function handlePickPhoto() {
    const picked = await pickPostDosePhoto();
    if (!picked) return;
    await uploadPickedPhoto(picked.uri);
  }

  function handleRetryUpload() {
    if (photo.status !== 'failed') return;
    void uploadPickedPhoto(photo.uri);
  }

  async function handleSave() {
    if (!logId) return;
    setSaveError(null);
    setSaving(true);
    try {
      const photoPath = photo.status === 'uploaded' ? photo.path : (existingPhotoPath ?? undefined);
      const payload = {
        injectable: {
          location: site,
          painAtSite,
          reactions,
          otherText: otherText.trim() || undefined,
          durationText: durationText.trim() || undefined,
          photoPath,
        },
      };

      if (existingLogId) {
        await medicationRepo.updatePostDoseLog(medicationId, existingLogId, payload);
      } else {
        await medicationRepo.createPostDoseLogWithId(medicationId, logId, payload);
        await medicationRepo.updateDose(medicationId, doseId, { postDoseLogId: logId });
        // Rotation advances from the medication's own stored nextSite, not
        // whichever site was logged this time (AC #4) — the schedule
        // marches forward independent of any one-off deviation from
        // rotation order. Only on first creation, never on a later edit.
        const med = await medicationRepo.get(medicationId);
        if (med) {
          await medicationRepo.update(medicationId, { nextSite: nextInjectionSite(med.nextSite) });
        }
      }
      onDone();
    } catch (error) {
      console.warn('[post-dose] failed to save:', error);
      setSaveError('Could not save. Try again.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]} edges={['top', 'bottom']}>
        <View accessibilityLabel="Loading" style={styles.loading} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title="After your dose" onBack={onCancel} backLabel="Cancel" right={<Text style={[theme.type.sub, { color: theme.colors.sub }]}>{medicationName}</Text>} />

        <View style={styles.field}>
          <Text style={[theme.type.label, { color: theme.colors.sub }]}>Injection site</Text>
          <View style={styles.siteGrid}>
            {INJECTION_SITES.map((option) => {
              const selected = option.value === site;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="button"
                  accessibilityLabel={`${option.label}, ${selected ? 'selected' : 'not selected'}`}
                  accessibilityState={{ selected }}
                  onPress={() => setSite(option.value)}
                  style={[
                    styles.siteButton,
                    {
                      borderColor: selected ? theme.colors.primary : theme.colors.line,
                      backgroundColor: selected ? theme.colors.primarySoft : theme.colors.card,
                    },
                  ]}
                >
                  <Text style={[theme.type.sub, { color: selected ? theme.colors.primary : theme.colors.ink, fontWeight: selected ? '700' : '400' }]}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Slider010 label="Pain at site" value={painAtSite} onChange={setPainAtSite} />

        <View style={styles.field}>
          <Text style={[theme.type.label, { color: theme.colors.sub }]}>Reactions</Text>
          <ChipRow
            mode="multi"
            options={[...REACTION_OPTIONS, { value: OTHER_REACTION_VALUE, label: 'Other' }]}
            value={reactions}
            onChange={handleReactionsChange}
            otherValue={OTHER_REACTION_VALUE}
            otherInput={
              <TextField
                value={otherText}
                onChangeText={setOtherText}
                placeholder="Describe it in your own words…"
                accessibilityLabel="Other reaction details"
              />
            }
          />
        </View>

        <View style={styles.field}>
          <Text style={[theme.type.label, { color: theme.colors.sub }]}>Reaction duration</Text>
          <TextField
            value={durationText}
            onChangeText={setDurationText}
            placeholder="e.g. 2 hours"
            accessibilityLabel="Reaction duration"
          />
        </View>

        <View style={styles.field}>
          <Text style={[theme.type.label, { color: theme.colors.sub }]}>Photo (optional)</Text>
          {photo.status === 'idle' && existingPhotoPath ? (
            <View style={styles.photoRow}>
              <Text style={[theme.type.sub, { color: theme.colors.good, fontWeight: '700' }]}>📷 Photo attached</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Replace photo" onPress={() => void handlePickPhoto()}>
                <Text style={[theme.type.sub, { color: theme.colors.primary, fontWeight: '700' }]}>Replace</Text>
              </Pressable>
            </View>
          ) : photo.status === 'idle' ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add a photo"
              onPress={() => void handlePickPhoto()}
              style={[styles.uploadButton, { borderColor: theme.colors.line }]}
            >
              <Text style={[theme.type.sub, { color: theme.colors.sub }]}>Upload</Text>
            </Pressable>
          ) : (
            <View style={styles.photoRow}>
              <Image source={{ uri: photo.uri }} style={styles.photoPreview} />
              {photo.status === 'uploading' ? (
                <Text style={[theme.type.sub, { color: theme.colors.sub }]}>Uploading…</Text>
              ) : photo.status === 'failed' ? (
                <Pressable accessibilityRole="button" accessibilityLabel="Retry photo upload" onPress={handleRetryUpload}>
                  <Text style={[theme.type.sub, { color: theme.colors.flare, fontWeight: '700' }]}>
                    Upload failed — Retry
                  </Text>
                </Pressable>
              ) : (
                <Text style={[theme.type.sub, { color: theme.colors.good, fontWeight: '700' }]}>Uploaded ✓</Text>
              )}
            </View>
          )}
        </View>

        {saveError ? (
          <Card tone="flare">
            <Text style={[theme.type.sub, { color: theme.colors.flare, textAlign: 'center' }]}>{saveError}</Text>
          </Card>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Save post-dose log"
          accessibilityState={{ disabled: saving }}
          disabled={saving}
          onPress={() => void handleSave()}
          style={[styles.saveButton, { backgroundColor: theme.colors.good, opacity: saving ? 0.7 : 1 }]}
        >
          <Text style={styles.saveButtonLabel}>{saving ? 'Saving…' : saveError ? 'Retry' : 'Save'}</Text>
        </Pressable>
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
  siteGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  siteButton: {
    flexBasis: '47%',
    flexGrow: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 12,
  },
  uploadButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingVertical: 14,
  },
  photoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  photoPreview: {
    width: 56,
    height: 56,
    borderRadius: 10,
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
});
