import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { type SegOption, ChipRow, Seg, SwitchRow, TextField } from '../../../components';
import { useTheme } from '../../../theme';
import { useCheckIn } from '../CheckInContext';
import { OTHER_SYMPTOM_VALUE, SYMPTOM_CHIP_OPTIONS } from './symptomChips';

const APPETITE_OPTIONS: SegOption<'low' | 'ok' | 'good'>[] = [
  { value: 'low', label: 'Low' },
  { value: 'ok', label: 'OK' },
  { value: 'good', label: 'Good' },
];

/** Step 3/N — Screen 07 layout (BACKLOG ST-115). Everything here is skippable. */
export default function SymptomsStepScreen() {
  const theme = useTheme();
  const { draft, updateDraft } = useCheckIn();
  const symptoms = draft.symptoms;

  const [otherText, setOtherText] = useState(symptoms.otherText ?? '');

  function handleOtherTextChange(text: string) {
    setOtherText(text);
    updateDraft({ symptoms: { ...symptoms, otherText: text } });
  }

  function handleChipsChange(chips: string[]) {
    const next = { ...symptoms, chips };
    if (!chips.includes(OTHER_SYMPTOM_VALUE)) {
      next.otherText = undefined;
      setOtherText('');
    }
    updateDraft({ symptoms: next });
  }

  return (
    <View style={styles.wrap}>
      <View>
        <SwitchRow
          label="Fever?"
          value={symptoms.fever}
          onChange={(fever) => updateDraft({ symptoms: { ...symptoms, fever } })}
        />
        <SwitchRow
          label="Nausea or throwing up?"
          variant="warn"
          value={symptoms.nausea}
          onChange={(nausea) => updateDraft({ symptoms: { ...symptoms, nausea } })}
        />
        <SwitchRow
          label="Medication taken today?"
          variant="good"
          value={symptoms.medsTaken}
          onChange={(medsTaken) => updateDraft({ symptoms: { ...symptoms, medsTaken } })}
          showDivider={false}
        />
      </View>

      <View style={styles.field}>
        <Text style={[theme.type.label, { color: theme.colors.sub }]}>Appetite</Text>
        <Seg
          options={APPETITE_OPTIONS}
          value={symptoms.appetite}
          onChange={(appetite) => updateDraft({ symptoms: { ...symptoms, appetite } })}
          accessibilityLabel="Appetite"
        />
      </View>

      <View style={styles.field}>
        <Text style={[theme.type.label, { color: theme.colors.sub }]}>Anything else physical?</Text>
        <ChipRow
          mode="multi"
          options={[...SYMPTOM_CHIP_OPTIONS, { value: OTHER_SYMPTOM_VALUE, label: 'Other' }]}
          value={symptoms.chips}
          onChange={handleChipsChange}
          otherValue={OTHER_SYMPTOM_VALUE}
          otherInput={
            <TextField
              value={otherText}
              onChangeText={handleOtherTextChange}
              placeholder="Tell us more"
              accessibilityLabel="Other symptom details"
            />
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 14,
  },
  field: {
    gap: 6,
  },
});
