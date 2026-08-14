import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View } from 'react-native';

import { useTheme } from '../theme';
import HomeTabScreen from './HomeTabScreen';
import PlaceholderScreen from './PlaceholderScreen';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

function TrackScreen() {
  return <PlaceholderScreen title="Track" subtitle="Meal log (ST-211) and bathroom trends (ST-221) land here." />;
}

function CalendarScreen() {
  return <PlaceholderScreen title="Calendar" subtitle="Month view (ST-131) + Insights (ST-302) land here." />;
}

function MoreScreen() {
  return <PlaceholderScreen title="More" subtitle="Medications, breathing, recipes, and settings land here." />;
}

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
        component={TrackScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} /> }}
      />
      <Tab.Screen
        name="Calendar"
        component={CalendarScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} /> }}
      />
      <Tab.Screen
        name="More"
        component={MoreScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} /> }}
      />
    </Tab.Navigator>
  );
}
