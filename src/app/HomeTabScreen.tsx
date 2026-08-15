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
 * Stands in for the real Home dashboard (ST-121). ST-117 wires the brick-red
 * flare entry; the dashboard itself lands later.
 */
export default function HomeTabScreen({ navigation }: HomeTabScreenProps) {
  const theme = useTheme();
  const onFilled = theme.scheme === 'light' ? theme.colors.bg : theme.colors.ink;

  return (
    <PlaceholderScreen title="Home" subtitle="Dashboard lands in ST-121.">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="I'm having a flare"
        onPress={() => navigation.navigate('FlareInterstitial')}
        style={[styles.button, { backgroundColor: theme.colors.flare }]}
      >
        <Text style={[styles.buttonLabel, { color: onFilled }]}>I'm having a flare</Text>
      </Pressable>
    </PlaceholderScreen>
  );
}

const styles = StyleSheet.create({
  button: {
    marginTop: 12,
    minHeight: 44,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonLabel: {
    fontWeight: '700',
    fontSize: 16.5,
  },
});
