import { useCallback, useEffect, useState } from 'react';
import { Alert, BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card, FootNote, ScrollHint } from '../../components';
import { useTheme } from '../../theme';
import PainStepScreen from './bodymap/PainStepScreen';
import { useCheckIn } from './CheckInContext';
import { saveCheckIn } from './saveCheckIn';
import { STEP_PLACEHOLDER_COPY, STEP_TITLES } from './steps';
import StoolStepScreen from './stool/StoolStepScreen';
import SymptomsStepScreen from './symptoms/SymptomsStepScreen';
import WrapupStepScreen from './wrapup/WrapupStepScreen';

const DISCLAIMER =
  "This log is for your personal tracking. Share it with your healthcare team — it's not medical advice.";

export interface CheckInWizardProps {
  onClose: () => void;
}

/**
 * The wizard chrome: header (back / "N of total" / close), one scrollable
 * step at a time, Next / Save Check-in. `pain`, `bathroom`, `symptoms`, and
 * `wrapup` are real; `teen` (ST-231) is still a placeholder.
 */
export default function CheckInWizard({ onClose }: CheckInWizardProps) {
  const theme = useTheme();
  const {
    draft,
    steps,
    stepIndex,
    currentStep,
    goNext,
    goBack,
    restoredFromDraft,
    discardDraft,
    clearPersistedDraft,
    loading,
  } = useCheckIn();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [scrollAreaHeight, setScrollAreaHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const overflowing = contentHeight > scrollAreaHeight;

  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex === steps.length - 1;
  const headerColor = draft.isFlare ? theme.colors.flare : theme.colors.sub;
  const onFilled = theme.scheme === 'light' ? theme.colors.bg : theme.colors.ink;

  const handleCloseRequest = useCallback(() => {
    if (saving || saved) return;
    Alert.alert('Save this for later?', "You can pick up where you left off, or discard what you've entered.", [
      { text: 'Discard', style: 'destructive', onPress: () => void discardDraft().then(onClose) },
      { text: 'Save for later', style: 'default', onPress: onClose },
      { text: 'Keep editing', style: 'cancel' },
    ]);
  }, [saving, saved, discardDraft, onClose]);

  function handleBack() {
    const moved = goBack();
    if (!moved) {
      handleCloseRequest();
    }
  }

  async function handleSave() {
    if (saving || saved) return;
    setSaveError(null);
    setSaving(true);
    try {
      await saveCheckIn(draft);
      await clearPersistedDraft();
      setSaved(true);
    } catch {
      setSaveError('Could not save. Try again.');
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    if (!saved) return;
    const handle = setTimeout(onClose, 1100);
    return () => clearTimeout(handle);
  }, [saved, onClose]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (saving || saved) return true;
      if (isFirstStep) {
        handleCloseRequest();
      } else {
        goBack();
      }
      return true;
    });
    return () => sub.remove();
  }, [saving, saved, isFirstStep, goBack, handleCloseRequest]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]} edges={['top', 'bottom']}>
        <View accessibilityLabel="Loading check-in" style={styles.scrollArea} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]} edges={['top', 'bottom']}>
      <View
        style={[
          styles.headerRow,
          draft.isFlare ? { borderBottomColor: theme.colors.flare, borderBottomWidth: 2 } : null,
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isFirstStep ? 'Close' : 'Back'}
          onPress={isFirstStep ? handleCloseRequest : handleBack}
          hitSlop={8}
        >
          <Text style={[theme.type.sub, { color: headerColor }]}>{isFirstStep ? '' : '‹ Back'}</Text>
        </Pressable>
        <Text style={[theme.type.sub, { color: headerColor }]}>
          {stepIndex + 1} of {steps.length}
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Close check-in" onPress={handleCloseRequest} hitSlop={8}>
          <Text style={[theme.type.sub, { color: headerColor }]}>✕</Text>
        </Pressable>
      </View>

      <View
        testID="checkin-scroll-area"
        style={styles.scrollArea}
        onLayout={(e) => setScrollAreaHeight(e.nativeEvent.layout.height)}
      >
        <ScrollView
          testID="checkin-scroll-view"
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={(_width, height) => setContentHeight(height)}
        >
          {draft.isFlare ? (
            <View style={[styles.flareBadge, { backgroundColor: theme.colors.flareSoft }]}>
              <Text style={[theme.type.label, { color: theme.colors.flare }]}>Flare</Text>
            </View>
          ) : null}

          <Text style={[theme.type.h1, { color: theme.colors.ink }]}>{STEP_TITLES[currentStep]}</Text>

          {restoredFromDraft ? (
            <Card tone="primary">
              <Text style={[theme.type.sub, { color: theme.colors.primary }]}>
                Picked up where you left off.
              </Text>
            </Card>
          ) : null}

          {currentStep === 'pain' ? (
            <PainStepScreen />
          ) : currentStep === 'bathroom' ? (
            <StoolStepScreen />
          ) : currentStep === 'symptoms' ? (
            <SymptomsStepScreen />
          ) : currentStep === 'wrapup' ? (
            <WrapupStepScreen />
          ) : (
            <Text style={[theme.type.sub, { color: theme.colors.sub }]}>{STEP_PLACEHOLDER_COPY[currentStep]}</Text>
          )}

          {saved ? (
            <Card tone="good">
              <Text style={[theme.type.sub, { color: theme.colors.good, textAlign: 'center' }]}>
                Logged. Nice work.
              </Text>
            </Card>
          ) : null}

          {saveError ? (
            <Card tone="flare">
              <Text
                accessibilityLiveRegion="polite"
                style={[theme.type.sub, { color: theme.colors.flare, textAlign: 'center' }]}
              >
                {saveError}
              </Text>
            </Card>
          ) : null}

          <View style={styles.grow} />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isLastStep ? 'Save Check-in' : 'Next'}
            accessibilityState={{ disabled: saving || saved, busy: saving }}
            disabled={saving || saved}
            onPress={isLastStep ? () => void handleSave() : goNext}
            style={[
              styles.button,
              { backgroundColor: theme.colors.good, opacity: saving || saved ? 0.7 : 1 },
            ]}
          >
            <Text style={[styles.buttonLabel, { color: onFilled }]}>
              {isLastStep ? (saveError ? 'Retry' : saving ? 'Saving…' : 'Save Check-in') : 'Next ›'}
            </Text>
          </Pressable>

          {isLastStep ? <FootNote>{DISCLAIMER}</FootNote> : null}
        </ScrollView>
        {overflowing ? <ScrollHint /> : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 6,
    minHeight: 32,
  },
  scrollArea: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: 16,
    gap: 12,
  },
  flareBadge: {
    alignSelf: 'flex-start',
    borderRadius: 99,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  grow: {
    minHeight: 12,
  },
  button: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 18,
  },
  buttonLabel: {
    fontWeight: '700',
    fontSize: 15,
  },
});
