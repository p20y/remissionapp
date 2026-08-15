import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '../theme';
import type { RootStackParamList } from './types';

type Props = NativeStackScreenProps<RootStackParamList, 'ComingSoon'>;

/**
 * Themed stand-in for a destination whose real story hasn't merged yet
 * (BACKLOG ST-121 AC #5) — Home's Breathe/Recipes/For my doctor quick-links
 * route here with their own title/subtitle instead of ever being a dead tap.
 */
export default function ComingSoonScreen({ navigation, route }: Props) {
  const theme = useTheme();
  const { title, subtitle } = route.params;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]} edges={['top', 'bottom']}>
      <View style={styles.headerRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={() => navigation.goBack()}
          hitSlop={8}
          style={styles.closeHit}
        >
          <Text style={[theme.type.sub, { color: theme.colors.sub }]}>✕</Text>
        </Pressable>
      </View>

      <View style={styles.body}>
        <Text style={[theme.type.h1, styles.title, { color: theme.colors.ink }]}>{title}</Text>
        <Text style={[theme.type.sub, styles.subtitle, { color: theme.colors.sub }]}>{subtitle}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  headerRow: {
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  closeHit: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 8,
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    maxWidth: 280,
  },
});
