import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Chip, ChipRow, Slider010, TextField } from '../../../components';
import { useTheme } from '../../../theme';
import { useCheckIn } from '../CheckInContext';
import { BodyMapFigure } from './BodyMapFigure';
import { type BodyZoneId, OTHER_ZONE, isWholeBellySelected, selectAllZones, toggleZone } from './zones';

const DESCRIPTOR_OPTIONS = [
  { value: 'stabbing', label: 'Stabbing' },
  { value: 'cramping', label: 'Cramping' },
  { value: 'burning', label: 'Burning' },
  { value: 'dull_ache', label: 'Dull ache' },
  { value: 'bloating', label: 'Bloating' },
  { value: 'gas', label: 'Gas' },
  { value: 'joint_pain', label: 'Joint pain' },
  { value: 'headache', label: 'Headache' },
] as const;

/** Step 1/N — Screen 05 layout, five-zone body map per v2 Screen 06 (BACKLOG ST-112). */
export default function PainStepScreen() {
  const theme = useTheme();
  const { draft, updateDraft } = useCheckIn();
  const zones = draft.bodyMap.zones;
  const somewhereElseSelected = zones.includes(OTHER_ZONE);

  const [otherText, setOtherText] = useState(draft.bodyMap.otherText ?? '');

  function handleToggleZone(zoneId: BodyZoneId) {
    updateDraft({ bodyMap: { ...draft.bodyMap, zones: toggleZone(zones, zoneId) } });
  }

  function handleWholeBelly() {
    // "My whole belly" only toggles the five anatomical zones — it should
    // never silently clear an independently-set "Somewhere else".
    const next = isWholeBellySelected(zones)
      ? somewhereElseSelected
        ? [OTHER_ZONE]
        : []
      : [...selectAllZones(), ...(somewhereElseSelected ? [OTHER_ZONE] : [])];
    updateDraft({ bodyMap: { ...draft.bodyMap, zones: next } });
  }

  function handleSomewhereElse() {
    const next = somewhereElseSelected ? zones.filter((zone) => zone !== OTHER_ZONE) : [...zones, OTHER_ZONE];
    updateDraft({
      bodyMap: {
        ...draft.bodyMap,
        zones: next,
        otherText: somewhereElseSelected ? undefined : draft.bodyMap.otherText,
      },
    });
  }

  function handleOtherTextChange(text: string) {
    setOtherText(text);
    updateDraft({ bodyMap: { ...draft.bodyMap, otherText: text } });
  }

  return (
    <View style={styles.wrap}>
      <Slider010 label="Pain level" value={draft.pain} onChange={(pain) => updateDraft({ pain })} />
      <Slider010 label="Fatigue" value={draft.fatigue} onChange={(fatigue) => updateDraft({ fatigue })} />

      <View style={styles.field}>
        <Text style={[theme.type.label, { color: theme.colors.sub }]}>Where does it hurt?</Text>
        <BodyMapFigure selectedZones={zones} onToggleZone={handleToggleZone} />
        <View style={styles.chipsRow}>
          <Chip label="My whole belly" selected={isWholeBellySelected(zones)} onPress={handleWholeBelly} />
          <Chip label="Somewhere else" selected={somewhereElseSelected} onPress={handleSomewhereElse} />
        </View>
        {somewhereElseSelected ? (
          <TextField
            value={otherText}
            onChangeText={handleOtherTextChange}
            placeholder="Where else?"
            accessibilityLabel="Where else it hurts"
          />
        ) : null}
      </View>

      <View style={styles.field}>
        <Text style={[theme.type.label, { color: theme.colors.sub }]}>What's it like?</Text>
        <ChipRow
          mode="multi"
          options={[...DESCRIPTOR_OPTIONS]}
          value={draft.descriptors}
          onChange={(descriptors) => updateDraft({ descriptors })}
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
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
});
