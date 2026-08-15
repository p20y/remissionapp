import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useTheme } from '../theme';
import PlaceholderScreen from './PlaceholderScreen';
import type { MainTabParamList, RootStackParamList } from './types';

type TrackTabScreenProps = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Track'>,
  NativeStackScreenProps<RootStackParamList>
>;

/**
 * Stands in for the Track hub (ST-211 / ST-221). ST-117 hosts the neutral
 * daily check-in entry here.
 */
export default function TrackTabScreen({ navigation }: TrackTabScreenProps) {
  const theme = useTheme();
  const onFilled = theme.scheme === 'light' ? theme.colors.bg : theme.colors.ink;

  return (
    <PlaceholderScreen title="Track" subtitle="Meal log (ST-211) and bathroom trends (ST-221) land here.">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Daily check-in"
        onPress={() => navigation.navigate('CheckInModal', { isFlare: false })}
        style={[styles.button, { backgroundColor: theme.colors.primary }]}
      >
        <Text style={[styles.buttonLabel, { color: onFilled }]}>Daily check-in</Text>
      </Pressable>
    </PlaceholderScreen>
  );
}

const styles = StyleSheet.create({
  button: {
    marginTop: 12,
    minHeight: 44,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonLabel: {
    fontWeight: '700',
    fontSize: 15,
  },
});
