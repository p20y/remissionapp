import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useProfile } from '../../app/providers/ProfileProvider';
import { Card } from '../../components';
import type { DayStatus } from '../../data/models/checkIn';
import { todayDateString } from '../../lib/dates';
import { MOOD_LABELS } from '../../lib/moodLabels';
import { countLoggedDays } from '../../lib/streak';
import { useTheme } from '../../theme';
import { buildGreeting, formatHomeDate } from './greeting';
import { useRecentCheckIns } from './useRecentCheckIns';

const STREAK_WINDOW_DAYS = 14;

const STATUS_TONE: Record<DayStatus, 'good' | 'maybe' | 'flare'> = {
  good: 'good',
  maybeFlare: 'maybe',
  flare: 'flare',
};

const STATUS_COPY: Record<DayStatus, string> = {
  good: 'Today looks steady. Nice.',
  maybeFlare: 'Might be worth keeping an eye on today.',
  flare: 'Sounds like a rough day. Take it easy on yourself.',
};

interface QuickLink {
  label: string;
  subtitle: string;
}

const QUICK_LINKS: QuickLink[] = [
  { label: 'Breathe', subtitle: 'Guided breathing exercises land in ST-401.' },
  { label: 'Recipes', subtitle: 'Gentle-food recipe ideas land in ST-402.' },
  { label: 'For my doctor', subtitle: 'AI-organized summaries for your care team land in ST-313.' },
];

export interface HomeScreenProps {
  onOpenFlare: () => void;
  onOpenCheckIn: () => void;
  onOpenComingSoon: (title: string, subtitle: string) => void;
}

function StatTile({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <Card style={styles.statTile}>
      <Text style={[theme.type.label, { color: theme.colors.sub }]}>{label}</Text>
      <Text style={[styles.statValue, { color: theme.colors.ink }]}>{value}</Text>
    </Card>
  );
}

/**
 * Home dashboard (BACKLOG ST-121). Navigation/route concerns stay in
 * HomeTabScreen — this component takes plain callback props so it can be
 * rendered and tested without a navigator, same pattern as CheckInWizard's
 * `onClose`.
 */
export default function HomeScreen({ onOpenFlare, onOpenCheckIn, onOpenComingSoon }: HomeScreenProps) {
  const theme = useTheme();
  const { profile } = useProfile();
  const { records } = useRecentCheckIns(STREAK_WINDOW_DAYS);

  const now = new Date();
  const today = todayDateString();
  const todayRecord = records.find((r) => r.date === today) ?? null;
  const streak = countLoggedDays(records, STREAK_WINDOW_DAYS, today);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View>
          <Text style={[theme.type.h1, { color: theme.colors.ink }]}>{buildGreeting(profile?.name, now.getHours())}</Text>
          <Text style={[theme.type.sub, { color: theme.colors.sub }]}>
            {formatHomeDate(now)} · logged{' '}
            <Text style={{ color: theme.colors.good, fontWeight: '700' }}>
              {streak} of your last {STREAK_WINDOW_DAYS} days
            </Text>
          </Text>
        </View>

        {todayRecord ? (
          <Card tone={STATUS_TONE[todayRecord.dayStatus]}>
            <Text style={[theme.type.sub, { color: theme.colors[STATUS_TONE[todayRecord.dayStatus]], fontWeight: '600' }]}>
              {STATUS_COPY[todayRecord.dayStatus]}
            </Text>
          </Card>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="No check-in yet today. Do today's check-in."
            onPress={onOpenCheckIn}
          >
            <Card tone="primary" style={styles.ctaCard}>
              <Text style={[theme.type.sub, { color: theme.colors.primary, fontWeight: '600' }]}>
                No check-in yet today
              </Text>
              <View style={[styles.ctaButton, { backgroundColor: theme.colors.good }]}>
                <Text style={styles.ctaButtonLabel}>✓ Do today&rsquo;s check-in</Text>
              </View>
            </Card>
          </Pressable>
        )}

        <View style={styles.statsRow}>
          <StatTile label="Mood" value={todayRecord?.mood ? MOOD_LABELS[todayRecord.mood] : '—'} />
          <StatTile label="Pain" value={todayRecord ? `${todayRecord.pain}/10` : '—'} />
          <StatTile label="Bathroom" value={todayRecord ? `${todayRecord.stool.frequencyCount}×` : '—'} />
        </View>

        {todayRecord ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Edit today's check-in" onPress={onOpenCheckIn} hitSlop={4}>
            <Text style={[theme.type.sub, { color: theme.colors.primary, fontWeight: '600' }]}>
              Edit today&rsquo;s check-in ›
            </Text>
          </Pressable>
        ) : null}

        {/* Medication/appointment card intentionally hidden until ST-201 ships (AC #4) — no placeholder lies. */}

        <View style={styles.quickLinksRow}>
          {QUICK_LINKS.map((link) => (
            <Pressable
              key={link.label}
              accessibilityRole="button"
              accessibilityLabel={link.label}
              onPress={() => onOpenComingSoon(link.label, link.subtitle)}
              style={[styles.quickLink, { backgroundColor: theme.colors.skySoft }]}
            >
              <Text style={[styles.quickLinkLabel, { color: theme.colors.sky }]}>{link.label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.grow} />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="I'm having a flare"
          onPress={onOpenFlare}
          style={[styles.flareButton, { backgroundColor: theme.colors.flare }]}
        >
          <Text style={[styles.flareButtonLabel, { color: theme.scheme === 'light' ? theme.colors.bg : theme.colors.ink }]}>
            I&rsquo;m having a flare
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: 16,
    gap: 12,
  },
  ctaCard: {
    gap: 8,
  },
  ctaButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 16,
  },
  ctaButtonLabel: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14.5,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statTile: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  statValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  quickLinksRow: {
    flexDirection: 'row',
    gap: 8,
  },
  quickLink: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 6,
  },
  quickLinkLabel: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  grow: {
    minHeight: 12,
  },
  flareButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 20,
  },
  flareButtonLabel: {
    fontWeight: '700',
    fontSize: 16.5,
  },
});
