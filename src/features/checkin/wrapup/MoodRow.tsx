import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Mood } from '../../../data/models/checkIn';
import { useTheme } from '../../../theme';
import { MoodFaceIcon } from './MoodFaceIcon';

const MOODS: Array<{ value: Mood; label: string }> = [
  { value: 'great', label: 'Great' },
  { value: 'okay', label: 'Okay' },
  { value: 'meh', label: 'Meh' },
  { value: 'low', label: 'Low' },
  { value: 'rough', label: 'Rough' },
];

export interface MoodRowProps {
  value: Mood | undefined;
  onChange: (mood: Mood) => void;
}

export function MoodRow({ value, onChange }: MoodRowProps) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      {MOODS.map((mood) => {
        const selected = value === mood.value;
        const color = selected ? theme.colors.good : theme.colors.sub;
        return (
          <Pressable
            key={mood.value}
            accessibilityRole="button"
            accessibilityLabel={mood.label}
            accessibilityState={{ selected }}
            onPress={() => onChange(mood.value)}
            style={styles.face}
          >
            <View
              style={[
                styles.circle,
                {
                  borderColor: selected ? theme.colors.good : theme.colors.line,
                  backgroundColor: selected ? theme.colors.goodSoft : theme.colors.card,
                },
              ]}
            >
              <MoodFaceIcon mood={mood.value} color={color} />
            </View>
            <Text style={[styles.label, { color: selected ? theme.colors.good : theme.colors.sub }]}>
              {mood.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 7,
  },
  face: {
    flex: 1,
    alignItems: 'center',
    minHeight: 44,
  },
  circle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 9.5,
    fontWeight: '700',
    marginTop: 3,
  },
});
