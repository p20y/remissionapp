import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Importing this here (rather than lazily inside a screen) makes sure the
// Firebase app, and its emulator connection in dev, initialize once at
// startup — before any screen tries to read `auth`/`db`/`storage`.
import './src/data/firebase';
import { RootNavigator } from './src/app';

export default function App() {
  return (
    <SafeAreaProvider>
      <RootNavigator />
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}
