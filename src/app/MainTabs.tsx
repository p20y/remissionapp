import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View } from 'react-native';

import CalendarScreen from '../features/calendar/CalendarScreen';
import { useTheme } from '../theme';
import HomeTabScreen from './HomeTabScreen';
import MoreStack from './MoreStack';
import TrackTabScreen from './TrackTabScreen';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

/**
 * Simple colored-square tab icon, matching the mockups' `.tab i` treatment
 * (a plain tinted block, not an icon set) — see design/mockups.html.
 */
function TabIcon({ focused }: { focused: boolean }) {
  const theme = useTheme();
  return (
    <View
      style={{
        width: 19,
        height: 19,
        borderRadius: 7,
        backgroundColor: focused ? theme.colors.primarySoft : theme.colors.line,
        borderWidth: focused ? 1.5 : 0,
        borderColor: theme.colors.primary,
      }}
    />
  );
}

/**
 * Bottom tab bar: Home, Track, Calendar, More — exactly four tabs.
 * Insights has no tab of its own; its cards live at the bottom of Calendar
 * (see BACKLOG ST-302 and ARCHITECTURE §12 decision #2).
 */
export default function MainTabs() {
  const theme = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.sub,
        tabBarStyle: {
          backgroundColor: theme.colors.card,
          borderTopColor: theme.colors.line,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeTabScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} /> }}
      />
      <Tab.Screen
        name="Track"
        component={TrackTabScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} /> }}
      />
      <Tab.Screen
        name="Calendar"
        component={CalendarScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} /> }}
      />
      <Tab.Screen
        name="More"
        component={MoreStack}
        options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} /> }}
      />
    </Tab.Navigator>
  );
}
