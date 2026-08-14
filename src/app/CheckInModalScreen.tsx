import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useTheme } from '../theme';
import PlaceholderScreen from './PlaceholderScreen';
import type { RootStackParamList } from './types';

type CheckInModalScreenProps = NativeStackScreenProps<RootStackParamList, 'CheckInModal'>;

/**
 * Stands in for the real 5-step check-in wizard (ST-111 onward). For ST-003
 * this proves the full-screen modal presentation and close behavior work;
 * the real wizard replaces this component's body, not its route.
 */
export default function CheckInModalScreen({ navigation, route }: CheckInModalScreenProps) {
  const theme = useTheme();
  const isFlare = route.params?.isFlare ?? false;

  return (
    <PlaceholderScreen
      title={isFlare ? 'Flare check-in' : 'Daily check-in'}
      subtitle="The 5-step wizard lands in ST-111 through ST-117."
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close check-in"
        onPress={() => navigation.goBack()}
        style={[styles.button, { borderColor: theme.colors.primary }]}
      >
        <Text style={[theme.type.body, { color: theme.colors.primary, fontWeight: '700' }]}>
          ✕ Close
        </Text>
      </Pressable>
    </PlaceholderScreen>
  );
}

const styles = StyleSheet.create({
  button: {
    marginTop: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1.5,
  },
});
