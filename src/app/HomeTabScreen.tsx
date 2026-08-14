import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useTheme } from '../theme';
import PlaceholderScreen from './PlaceholderScreen';
import type { MainTabParamList, RootStackParamList } from './types';

type HomeTabScreenProps = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

/**
 * Stands in for the real Home dashboard (ST-121). Its one job for ST-003 is
 * proving the Check-in modal is reachable from a tab screen — the button
 * below is scaffold-only and will be replaced by the real "I'm having a
 * flare" / "Do today's check-in" entry points.
 */
export default function HomeTabScreen({ navigation }: HomeTabScreenProps) {
  const theme = useTheme();

  return (
    <PlaceholderScreen title="Home" subtitle="Dashboard lands in ST-121.">
      {__DEV__ ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open check-in (dev only)"
          onPress={() => navigation.navigate('CheckInModal', { isFlare: false })}
          style={[styles.button, { backgroundColor: theme.colors.primary }]}
        >
          <Text style={[theme.type.body, styles.buttonLabel]}>Open check-in (dev)</Text>
        </Pressable>
      ) : null}
    </PlaceholderScreen>
  );
}

const styles = StyleSheet.create({
  button: {
    marginTop: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  buttonLabel: {
    color: '#fff',
    fontWeight: '700',
  },
});
