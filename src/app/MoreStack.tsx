import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ComponentGalleryScreen from '../components/ComponentGalleryScreen';
import { useTheme } from '../theme';
import MedicationFormScreen from './MedicationFormScreen';
import MedicationsScreen from './MedicationsScreen';
import NotificationsDebugScreen from './NotificationsDebugScreen';
import PostDoseLogInjectableScreen from './PostDoseLogInjectableScreen';
import PostDoseLogOralScreen from './PostDoseLogOralScreen';
import type { MoreStackParamList } from './types';

const Stack = createNativeStackNavigator<MoreStackParamList>();

type MoreHomeProps = NativeStackScreenProps<MoreStackParamList, 'MoreHome'>;

function MoreHomeScreen({ navigation }: MoreHomeProps) {
  const theme = useTheme();

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: theme.colors.ink }]}>More</Text>
        <Text style={[styles.subtitle, { color: theme.colors.sub }]}>
          Breathing, recipes, and settings land here.
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Medications"
          onPress={() => navigation.navigate('Medications')}
          style={[styles.devButton, { borderColor: theme.colors.primary }]}
        >
          <Text style={[styles.devButtonLabel, { color: theme.colors.primary }]}>💊 Medications</Text>
        </Pressable>
        {__DEV__ ? (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open component gallery"
              onPress={() => navigation.navigate('ComponentGallery')}
              style={[styles.devButton, { borderColor: theme.colors.primary }]}
            >
              <Text style={[styles.devButtonLabel, { color: theme.colors.primary }]}>
                🧪 Component gallery (dev only)
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Scheduled notifications"
              onPress={() => navigation.navigate('NotificationsDebug')}
              style={[styles.devButton, { borderColor: theme.colors.primary }]}
            >
              <Text style={[styles.devButtonLabel, { color: theme.colors.primary }]}>
                🔔 Scheduled notifications (dev only)
              </Text>
            </Pressable>
          </>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

/**
 * The More tab is its own stack (not a flat screen) so it can host both the
 * real destinations ARCHITECTURE §10 lists under More (Medications ->
 * PostDoseLog, ST-201+) and the dev-only Component Gallery, without
 * reshaping MainTabs later.
 */
export default function MoreStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MoreHome" component={MoreHomeScreen} />
      <Stack.Screen name="ComponentGallery" component={ComponentGalleryScreen} />
      <Stack.Screen name="Medications" component={MedicationsScreen} />
      <Stack.Screen name="MedicationForm" component={MedicationFormScreen} />
      <Stack.Screen name="PostDoseLogInjectable" component={PostDoseLogInjectableScreen} />
      <Stack.Screen name="PostDoseLogOral" component={PostDoseLogOralScreen} />
      <Stack.Screen name="NotificationsDebug" component={NotificationsDebugScreen} />
    </Stack.Navigator>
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
  devButton: {
    marginTop: 12,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  devButtonLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
});
