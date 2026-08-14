import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { MoreStackParamList } from '../app/types';
import { useTheme } from '../theme';
import { Card } from './Card';
import { Chip, ChipRow } from './Chip';
import { FootNote } from './FootNote';
import { Pill } from './Pill';
import { ScreenHeader } from './ScreenHeader';
import { ScrollHint } from './ScrollHint';
import { Seg } from './Seg';
import { Slider010 } from './Slider010';
import { Stepper } from './Stepper';
import { SwitchRow } from './SwitchRow';
import { TextField } from './TextField';

type Props = NativeStackScreenProps<MoreStackParamList, 'ComponentGallery'>;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.colors.sub }]}>{title}</Text>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

/**
 * Dev-only review surface for every component in src/components/, in every
 * variant/state called out by ST-006. Reached from More > Component Gallery
 * (only rendered when `__DEV__`, see MoreStack.tsx).
 */
export default function ComponentGalleryScreen({ navigation }: Props) {
  const theme = useTheme();

  const [painValue, setPainValue] = useState(5);
  const [fatigueValue, setFatigueValue] = useState(2);
  const [waterCount, setWaterCount] = useState(5);
  const [stepperAtMin, setStepperAtMin] = useState(0);
  const [seg, setSeg] = useState<'low' | 'ok' | 'good'>('ok');
  const [switchGood, setSwitchGood] = useState(true);
  const [switchWarn, setSwitchWarn] = useState(false);
  const [switchDanger, setSwitchDanger] = useState(false);
  const [singleChip, setSingleChip] = useState<'stabbing' | 'cramping' | 'burning' | null>('cramping');
  const [multiChips, setMultiChips] = useState<string[]>(['bloating']);
  const [otherChips, setOtherChips] = useState<string[]>(['other']);
  const [otherText, setOtherText] = useState('');
  const [note, setNote] = useState('');

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]} edges={['top', 'bottom']}>
      <View style={styles.headerWrap}>
        <ScreenHeader title="Component gallery" onBack={navigation.goBack} stepLabel="Dev only" />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Section title="Card (tone: default / primary / good / maybe / flare)">
          <View style={styles.stack}>
            <Card>
              <Text style={{ color: theme.colors.ink }}>Default card</Text>
            </Card>
            <Card tone="primary">
              <Text style={{ color: theme.colors.primary }}>Primary tone</Text>
            </Card>
            <Card tone="good">
              <Text style={{ color: theme.colors.good }}>Good tone</Text>
            </Card>
            <Card tone="maybe">
              <Text style={{ color: theme.colors.maybe }}>Maybe tone</Text>
            </Card>
            <Card tone="flare">
              <Text style={{ color: theme.colors.flare }}>Flare tone</Text>
            </Card>
          </View>
        </Section>

        <Section title="Pill (good / maybe / flare / info)">
          <View style={styles.row}>
            <Pill label="Good" variant="good" />
            <Pill label="Maybe" variant="maybe" />
            <Pill label="Flare" variant="flare" />
            <Pill label="Info" variant="info" />
          </View>
        </Section>

        <Section title="Chip — read-only tone badges">
          <View style={styles.row}>
            <Chip label="Typical" tone="good" />
            <Chip label="Maybe a flare" tone="maybe" />
            <Chip label="Flag for doctor" tone="flare" />
          </View>
        </Section>

        <Section title="ChipRow — single-select">
          <ChipRow
            mode="single"
            options={[
              { value: 'stabbing', label: 'Stabbing' },
              { value: 'cramping', label: 'Cramping' },
              { value: 'burning', label: 'Burning' },
            ]}
            value={singleChip}
            onChange={setSingleChip}
          />
        </Section>

        <Section title="ChipRow — multi-select">
          <ChipRow
            mode="multi"
            options={[
              { value: 'bloating', label: 'Bloating' },
              { value: 'gas', label: 'Gas' },
              { value: 'joint_pain', label: 'Joint pain' },
              { value: 'headache', label: 'Headache' },
            ]}
            value={multiChips}
            onChange={setMultiChips}
          />
        </Section>

        <Section title='ChipRow — "Other" reveals a text input'>
          <ChipRow
            mode="multi"
            options={[
              { value: 'redness', label: 'Redness' },
              { value: 'swelling', label: 'Swelling' },
              { value: 'other', label: 'Other' },
            ]}
            value={otherChips}
            onChange={setOtherChips}
            otherValue="other"
            otherInput={
              <TextField
                value={otherText}
                onChangeText={setOtherText}
                placeholder="Describe it in your own words…"
              />
            }
          />
        </Section>

        <Section title="Seg">
          <Seg
            accessibilityLabel="Appetite"
            options={[
              { value: 'low', label: 'Low' },
              { value: 'ok', label: 'OK' },
              { value: 'good', label: 'Good' },
            ]}
            value={seg}
            onChange={setSeg}
          />
        </Section>

        <Section title="Slider010">
          <View style={styles.stack}>
            <Slider010 label="Pain level" value={painValue} onChange={setPainValue} />
            <Slider010 label="Fatigue" value={fatigueValue} onChange={setFatigueValue} />
          </View>
        </Section>

        <Section title="SwitchRow (good / warn / danger)">
          <Card>
            <SwitchRow label="Attended school today" value={switchGood} onChange={setSwitchGood} variant="good" />
            <SwitchRow label="Nausea?" value={switchWarn} onChange={setSwitchWarn} variant="warn" />
            <SwitchRow
              label="Blood or mucus present?"
              value={switchDanger}
              onChange={setSwitchDanger}
              variant="danger"
              showDivider={false}
            />
          </Card>
        </Section>

        <Section title="Stepper">
          <View style={styles.stack}>
            <Stepper label="Water today" value={waterCount} onChange={setWaterCount} min={0} max={15} />
            <Text style={[styles.caption, { color: theme.colors.sub }]}>At min (0) — decrement disabled:</Text>
            <Stepper label="At min" value={stepperAtMin} onChange={setStepperAtMin} min={0} max={6} />
          </View>
        </Section>

        <Section title="TextField (single + multiline)">
          <View style={styles.stack}>
            <TextField value="" onChangeText={() => {}} placeholder="Single line" />
            <TextField value={note} onChangeText={setNote} placeholder="Notes…" multiline />
          </View>
        </Section>

        <Section title="FootNote">
          <FootNote>
            This log is for your personal tracking. Share it with your healthcare team — it's not
            medical advice.
          </FootNote>
        </Section>

        <Section title="ScrollHint (bottom fade + pill, shown over a fixed box here)">
          <View style={[styles.hintBox, { borderColor: theme.colors.line }]}>
            <Text style={{ color: theme.colors.sub }}>Simulated overflowing content…</Text>
            <ScrollHint />
          </View>
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  headerWrap: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  content: {
    padding: 16,
    gap: 20,
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.1,
  },
  sectionBody: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  stack: {
    gap: 10,
  },
  caption: {
    fontSize: 11,
  },
  hintBox: {
    height: 90,
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    overflow: 'hidden',
  },
});
