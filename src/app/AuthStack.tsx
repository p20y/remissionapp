import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SignInScreen from '../features/auth/SignInScreen';
import WelcomeScreen from '../features/auth/WelcomeScreen';
import type { AuthStackParamList } from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export default function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, gestureEnabled: true }}>
      <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ gestureEnabled: false }} />
      <Stack.Screen name="SignIn" component={SignInScreen} />
    </Stack.Navigator>
  );
}
