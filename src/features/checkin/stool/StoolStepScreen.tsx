import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ChipRow, Stepper, SwitchRow } from '../../../components';
import { deriveStoolFrequency } from '../../../lib/stoolFrequency';
import { useTheme } from '../../../theme';
import { useCheckIn } from '../CheckInContext';
import { BRISTOL_ICONS } from './BristolIcons';
import {
  BRISTOL_TYPE_IDS,
  BRISTOL_TYPE_LABELS,
  type BristolCardKey,
  bristolSeverityTone,
  currentBristolCard,
  stoolPatchForCard,
} from './bristolTypes';

const ALL_CARDS: BristolCardKey[] = [...BRISTOL_TYPE_IDS, 'didntLook', 'didntGo'];

const HAPPENING_OPTIONS = [
  { value: 'frequent_diarrhea', label: 'Frequent diarrhea / loose stools' },
  { value: 'belly_cramps', label: 'Belly cramps & stomach pain' },
  { value: 'strong_urge', label: 'Strong sudden urge' },
  { value: 'urge_nothing', label: 'Urge but nothing comes out' },
] as const;

function cardLabel(card: BristolCardKey): string {
  if (card === 'didntLook') return "Didn't look";
  if (card === 'didntGo') return "Didn't go";
  return BRISTOL_TYPE_LABELS[card];
}

function BristolCard({ card, selected, onPress }: { card: BristolCardKey; selected: boolean; onPress: () => void }) {
  const theme = useTheme();
  const tone = typeof card === 'number' ? bristolSeverityTone(card) : undefined;
  const ringColor = selected
    ? tone
      ? { good: theme.colors.good, maybe: theme.colors.maybe, flare: theme.colors.flare }[tone]
      : theme.colors.primary
    : theme.colors.line;
  const bgColor = selected
    ? tone
      ? { good: theme.colors.goodSoft, maybe: theme.colors.maybeSoft, flare: theme.colors.flareSoft }[tone]
      : theme.colors.primarySoft
    : theme.colors.card;
  const label = cardLabel(card);
  const Icon = typeof card === 'number' ? BRISTOL_ICONS[card] : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${selected ? 'selected' : 'not selected'}`}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={styles.cardWrap}
      hitSlop={2}
    >
      <View style={[styles.iconBox, { borderColor: ringColor, backgroundColor: bgColor }]}>
        {Icon ? (
          <Icon />
        ) : (
          <Text style={[styles.specialGlyph, { color: theme.colors.sub }]}>{card === 'didntLook' ? '?' : '–'}</Text>
        )}
      </View>
      {typeof card === 'number' ? <Text style={[styles.cardNum, { color: theme.colors.ink }]}>{card}</Text> : null}
      <Text style={[styles.cardLabel, { color: theme.colors.sub }]} numberOfLines={2}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Step 2/N — Screen 06 layout, Bristol grid in plain words per v2 Screen 07 (BACKLOG ST-114). */
export default function StoolStepScreen() {
  const theme = useTheme();
  const { draft, updateDraft } = useCheckIn();
  const stool = draft.stool;
  const activeCard = currentBristolCard(stool);
  const disabled = !stool.wentToday;

  function handleSelectCard(card: BristolCardKey) {
    updateDraft({ stool: stoolPatchForCard(stool, card) });
  }

  function handleFrequencyChange(count: number) {
    updateDraft({ stool: { ...stool, frequencyCount: count, frequency: deriveStoolFrequency(count) } });
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.field}>
        <Text style={[theme.type.label, { color: theme.colors.sub }]}>How many times today?</Text>
        <Stepper
          label="Visits today"
          value={stool.frequencyCount}
          onChange={handleFrequencyChange}
          min={0}
          max={20}
          disabled={disabled}
        />
      </View>

      <View style={styles.field}>
        <Text style={[theme.type.label, { color: theme.colors.sub }]}>What did it look like?</Text>
        <View style={styles.grid}>
          {ALL_CARDS.map((card) => (
            <BristolCard key={card} card={card} selected={activeCard === card} onPress={() => handleSelectCard(card)} />
          ))}
        </View>
      </View>

      <SwitchRow
        label="Blood or mucus present?"
        variant="danger"
        value={stool.bloodOrMucus}
        onChange={(bloodOrMucus) => updateDraft({ stool: { ...stool, bloodOrMucus } })}
        disabled={disabled}
      />
      <SwitchRow
        label="Had to rush to get there?"
        value={stool.urgency === 'severe'}
        onChange={(rushed) => updateDraft({ stool: { ...stool, urgency: rushed ? 'severe' : 'none' } })}
        disabled={disabled}
        showDivider={false}
      />

      <View style={styles.field}>
        <Text style={[theme.type.label, { color: theme.colors.sub }]}>What's happening?</Text>
        <ChipRow
          mode="multi"
          options={[...HAPPENING_OPTIONS]}
          value={stool.happening}
          onChange={(happening) => updateDraft({ stool: { ...stool, happening } })}
          disabled={disabled}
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  cardWrap: {
    flexBasis: '22%',
    flexGrow: 0,
    alignItems: 'center',
    gap: 2,
  },
  iconBox: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  specialGlyph: {
    fontSize: 15,
    fontWeight: '700',
  },
  cardNum: {
    fontSize: 10.5,
    fontWeight: '800',
    marginTop: 2,
  },
  cardLabel: {
    fontSize: 9,
    textAlign: 'center',
  },
});
