import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '../theme';

interface PlaceholderScreenProps {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}

/**
 * Generic themed stand-in for a screen that hasn't been built yet. Used by
 * the nav shell (ST-003) for every tab/route whose real feature story
 * (ST-101, ST-121, ST-131, ST-111, ...) hasn't landed.
 */
export default function PlaceholderScreen({ title, subtitle, children }: PlaceholderScreenProps) {
  const theme = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.bg }]}>
      <View style={styles.content}>
        <Text style={[theme.type.h1, styles.title, { color: theme.colors.ink }]}>{title}</Text>
        {subtitle ? (
          <Text style={[theme.type.sub, styles.subtitle, { color: theme.colors.sub }]}>
            {subtitle}
          </Text>
        ) : null}
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    maxWidth: 280,
  },
});
