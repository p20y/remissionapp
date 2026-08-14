import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { OnboardingStackParamList } from '../../app/types';
import { Card, ChipRow, Pill, ScreenHeader, Stepper, TextField } from '../../components';
import { useTheme } from '../../theme';
import { useOnboarding } from './OnboardingContext';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'AboutYou'>;

const GENDER_OPTIONS = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'nonbinary', label: 'Non-binary' },
  { value: 'undisclosed', label: 'Prefer not to say' },
] as const;

const NAME_MAX_LENGTH = 40;
const MIN_AGE = 5;
const MAX_AGE = 99;

/** Screen 01 / Step 1 of 2 — see design/mockups.html and the v2 teen variant for the "What should we call you?" phrasing. */
export default function AboutYouScreen({ navigation }: Props) {
  const theme = useTheme();
  const { draft, cycleTrackingEnabled, teenWellnessEnabled, setName, setAge, setGender } = useOnboarding();

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.headerBlock}>
          <ScreenHeader title="A bit about you" stepLabel="Step 1 of 2" />
          <View style={[styles.progressTrack, { backgroundColor: theme.colors.line }]}>
            <View style={[styles.progressFill, { width: '50%', backgroundColor: theme.colors.primary }]} />
          </View>
          <Text style={[theme.type.sub, { color: theme.colors.sub }]}>
            This helps us personalize your dashboard and check-ins.
          </Text>
        </View>

        <View style={styles.field}>
          <Text style={[theme.type.label, { color: theme.colors.sub }]}>What should we call you?</Text>
          <TextField
            value={draft.name}
            onChangeText={(text) => setName(text.slice(0, NAME_MAX_LENGTH))}
            placeholder="Your name (optional)"
            maxLength={NAME_MAX_LENGTH}
            autoCapitalize="words"
          />
        </View>

        <View style={styles.field}>
          <Text style={[theme.type.label, { color: theme.colors.sub }]}>Age</Text>
          <Stepper label="Age" value={draft.age} onChange={setAge} min={MIN_AGE} max={MAX_AGE} />
        </View>

        <View style={styles.field}>
          <Text style={[theme.type.label, { color: theme.colors.sub }]}>Gender</Text>
          <ChipRow mode="single" options={[...GENDER_OPTIONS]} value={draft.gender} onChange={setGender} />
        </View>

        {cycleTrackingEnabled ? (
          <Card tone="primary">
            <View style={styles.cardTitleRow}>
              <Text style={[theme.type.label, { color: theme.colors.primary }]}>Track menstrual cycle</Text>
              <Pill label="On" variant="info" />
            </View>
            <Text style={[theme.type.sub, styles.cardSub, { color: theme.colors.sub }]}>
              Optional — compare hormonal changes with your symptoms.
            </Text>
          </Card>
        ) : null}

        {teenWellnessEnabled ? (
          <Card tone="primary">
            <View style={styles.cardTitleRow}>
              <Text style={[theme.type.label, { color: theme.colors.primary }]}>Since you're a teen</Text>
              <Pill label="On" variant="info" />
            </View>
            <Text style={[theme.type.sub, styles.cardSub, { color: theme.colors.sub }]}>
              We'll add a school &amp; home life step to your daily check-in.
            </Text>
          </Card>
        ) : null}

        <View style={styles.grow} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Continue"
          onPress={() => navigation.navigate('DiagnosisCare')}
          style={[styles.button, { backgroundColor: theme.colors.primary }]}
        >
          <Text style={styles.buttonLabel}>Continue</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: 16,
    gap: 14,
  },
  headerBlock: {
    gap: 6,
  },
  progressTrack: {
    height: 7,
    borderRadius: 99,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 99,
  },
  field: {
    gap: 6,
  },
  cardTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardSub: {
    marginTop: 2,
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
