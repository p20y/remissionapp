import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '../../components';
import { useTheme } from '../../theme';
import { useCheckIn } from './CheckInContext';
import { STEP_PLACEHOLDER_COPY, STEP_TITLES } from './steps';

export interface CheckInWizardProps {
  onClose: () => void;
}

/**
 * The wizard chrome: header (back / "N of total" / close), one scrollable
 * step at a time, Next/Save. Each step's *content* is still a placeholder
 * here — ST-112 (pain), ST-114 (bathroom), ST-115 (symptoms), ST-231
 * (teen), and ST-116 (wrapup, which also owns the real Save) each replace
 * their case in `renderStepBody` below with their real screen.
 */
export default function CheckInWizard({ onClose }: CheckInWizardProps) {
  const theme = useTheme();
  const { draft, steps, stepIndex, currentStep, goNext, goBack, restoredFromDraft, discardDraft } =
    useCheckIn();
  const [stubSaved, setStubSaved] = useState(false);

  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex === steps.length - 1;

  function handleBack() {
    const moved = goBack();
    if (!moved) {
      handleCloseRequest();
    }
  }

  function handleCloseRequest() {
    Alert.alert('Save this for later?', "You can pick up where you left off, or discard what you've entered.", [
      { text: 'Discard', style: 'destructive', onPress: () => void discardDraft().then(onClose) },
      { text: 'Save for later', style: 'default', onPress: onClose },
      { text: 'Keep editing', style: 'cancel' },
    ]);
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]} edges={['top', 'bottom']}>
      <View style={styles.headerRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isFirstStep ? 'Close' : 'Back'}
          onPress={isFirstStep ? handleCloseRequest : handleBack}
          hitSlop={8}
        >
          <Text style={[theme.type.sub, { color: theme.colors.sub }]}>{isFirstStep ? '' : '‹ Back'}</Text>
        </Pressable>
        <Text style={[theme.type.sub, { color: theme.colors.sub }]}>
          {stepIndex + 1} of {steps.length}
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Close check-in" onPress={handleCloseRequest} hitSlop={8}>
          <Text style={[theme.type.sub, { color: theme.colors.sub }]}>✕</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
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

        <Text style={[theme.type.sub, { color: theme.colors.sub }]}>{STEP_PLACEHOLDER_COPY[currentStep]}</Text>

        {isLastStep && stubSaved ? (
          <Card tone="good">
            <Text style={[theme.type.sub, { color: theme.colors.good }]}>
              This will save to your calendar and Home once ST-116 is built.
            </Text>
          </Card>
        ) : null}

        <View style={styles.grow} />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isLastStep ? 'Save' : 'Next'}
          onPress={isLastStep ? () => setStubSaved(true) : goNext}
          style={[styles.button, { backgroundColor: theme.colors.good }]}
        >
          <Text style={styles.buttonLabel}>{isLastStep ? 'Save' : 'Next ›'}</Text>
        </Pressable>
      </ScrollView>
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
    minHeight: 32,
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
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
});
