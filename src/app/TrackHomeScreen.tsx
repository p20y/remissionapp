import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '../theme';
import type { MainTabParamList, RootStackParamList, TrackStackParamList } from './types';

type TrackHomeScreenProps = CompositeScreenProps<
  NativeStackScreenProps<TrackStackParamList, 'TrackHome'>,
  CompositeScreenProps<BottomTabScreenProps<MainTabParamList, 'Track'>, NativeStackScreenProps<RootStackParamList>>
>;

/** The Track tab's hub: daily check-in (ST-117) and meal log (ST-211) entries. Bathroom trends (ST-221) lands here next. */
export default function TrackHomeScreen({ navigation }: TrackHomeScreenProps) {
  const theme = useTheme();
  const onFilled = theme.scheme === 'light' ? theme.colors.bg : theme.colors.ink;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: theme.colors.ink }]}>Track</Text>
        <Text style={[styles.subtitle, { color: theme.colors.sub }]}>Bathroom trends (ST-221) land here.</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Daily check-in"
          onPress={() => navigation.navigate('CheckInModal', { isFlare: false })}
          style={[styles.button, { backgroundColor: theme.colors.primary }]}
        >
          <Text style={[styles.buttonLabel, { color: onFilled }]}>Daily check-in</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Log a meal"
          onPress={() => navigation.navigate('MealLog')}
          style={[styles.button, styles.ghostButton, { borderColor: theme.colors.primary }]}
        >
          <Text style={[styles.buttonLabel, { color: theme.colors.primary }]}>Log a meal</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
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
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13.5,
    textAlign: 'center',
    maxWidth: 280,
  },
  button: {
    marginTop: 4,
    minHeight: 44,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 200,
  },
  ghostButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
  },
  buttonLabel: {
    fontWeight: '700',
    fontSize: 15,
  },
});
