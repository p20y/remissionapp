import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { listScheduledNotificationsForDebug, type ScheduledNotificationSummary } from '../lib/notifications';
import { useTheme } from '../theme';

function formatTrigger(trigger: ScheduledNotificationSummary['trigger']): string {
  if (!trigger || typeof trigger !== 'object') return 'no trigger';
  const t = trigger as { hour?: number; minute?: number; type?: string };
  if (typeof t.hour === 'number' && typeof t.minute === 'number') {
    return `daily ${String(t.hour).padStart(2, '0')}:${String(t.minute).padStart(2, '0')}`;
  }
  return JSON.stringify(trigger);
}

/**
 * Dev-only screen listing every currently-scheduled local notification, so
 * ST-202 AC #3 ("verified by listing scheduled notifications in a dev
 * screen") can actually be checked on-device. Reached from More, __DEV__ only.
 */
export default function NotificationsDebugScreen() {
  const theme = useTheme();
  const [notifications, setNotifications] = useState<ScheduledNotificationSummary[]>([]);

  const refresh = useCallback(() => {
    listScheduledNotificationsForDebug()
      .then(setNotifications)
      .catch((error) => console.warn('[notifications-debug] failed to list scheduled notifications:', error));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]} edges={['top', 'bottom']}>
      <View style={styles.headerRow}>
        <Text style={[theme.type.h1, { color: theme.colors.ink }]}>Scheduled notifications</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Refresh" onPress={refresh} hitSlop={8}>
          <Text style={[theme.type.sub, { color: theme.colors.primary, fontWeight: '700' }]}>Refresh</Text>
        </Pressable>
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.identifier}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={[theme.type.sub, { color: theme.colors.sub }]}>Nothing scheduled right now.</Text>
        }
        renderItem={({ item }) => (
          <View style={[styles.row, { borderColor: theme.colors.line }]}>
            <Text style={[theme.type.body, { color: theme.colors.ink }]}>{item.title ?? '(no title)'}</Text>
            <Text style={[theme.type.sub, { color: theme.colors.sub }]}>{item.identifier}</Text>
            <Text style={[theme.type.sub, { color: theme.colors.sub }]}>{formatTrigger(item.trigger)}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  list: {
    padding: 16,
    gap: 8,
  },
  row: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    gap: 2,
  },
});
