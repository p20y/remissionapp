import { createNavigationContainerRef } from '@react-navigation/native';

import type { RootStackParamList } from './types';

/** Lets notifications.ts (the only module allowed to touch expo-notifications) navigate on a notification tap without RootNavigator wiring a prop-drilled callback through every screen. */
export const navigationRef = createNavigationContainerRef<RootStackParamList>();
