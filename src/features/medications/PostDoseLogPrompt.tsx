import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '../../components';
import { useTheme } from '../../theme';

export interface PostDoseLogPromptProps {
  onOpen: () => void;
  onSkip: () => void;
}

/** The "Two quick questions..." card shown right after marking an injectable dose taken (BACKLOG ST-204 AC #1). */
export function PostDoseLogPrompt({ onOpen, onSkip }: PostDoseLogPromptProps) {
  const theme = useTheme();

  return (
    <Card tone="primary">
      <Text style={[theme.type.sub, { color: theme.colors.primary }]}>
        Two quick questions about how the spot feels — 10 seconds
      </Text>
      <View style={styles.row}>
        <Pressable accessibilityRole="button" accessibilityLabel="Skip" onPress={onSkip} hitSlop={4}>
          <Text style={[theme.type.sub, { color: theme.colors.sub, fontWeight: '600' }]}>Skip</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Open" onPress={onOpen} hitSlop={4}>
          <Text style={[theme.type.sub, { color: theme.colors.primary, fontWeight: '700' }]}>Open</Text>
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 20,
    marginTop: 8,
  },
});
