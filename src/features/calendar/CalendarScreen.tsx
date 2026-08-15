import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card, Pill } from '../../components';
import { checkInRepo, type CheckInRecord } from '../../data/repos/checkInRepo';
import type { DayStatus } from '../../data/models/checkIn';
import { toDateString, todayDateString } from '../../lib/dates';
import { DAY_STATUS_TONE } from '../../lib/dayStatusTone';
import { useTheme } from '../../theme';
import { summarizeCheckIn } from './checkInSummary';
import { formatDetailDate } from './formatDetailDate';
import { buildMonthGrid } from './monthGrid';

const FULL_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const WEEKDAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** v2 wording (BACKLOG ST-131 AC #5) — "Iffy" instead of v1's "Maybe a flare". */
const STATUS_LABEL: Record<DayStatus, string> = {
  good: 'Good',
  maybeFlare: 'Iffy',
  flare: 'Flare',
};

const STATUS_ORDER: DayStatus[] = ['good', 'maybeFlare', 'flare'];

function monthKeyFor(year: number, month: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}`;
}

/** Calendar month view (BACKLOG ST-131). Insights (ST-302) replaces the "Your patterns" placeholder. */
export default function CalendarScreen() {
  const theme = useTheme();
  const today = todayDateString();

  const [visible, setVisible] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(today);
  const [records, setRecords] = useState<CheckInRecord[]>([]);

  // One fetch per visible month, cached for the life of this screen instance
  // (AC #3) — paging back to a month already seen doesn't refetch it.
  const cacheRef = useRef<Map<string, CheckInRecord[]>>(new Map());
  const monthKey = monthKeyFor(visible.year, visible.month);

  useEffect(() => {
    const cached = cacheRef.current.get(monthKey);
    if (cached) {
      setRecords(cached);
      return;
    }

    let cancelled = false;
    const start = toDateString(new Date(visible.year, visible.month, 1));
    const end = toDateString(new Date(visible.year, visible.month + 1, 0));
    checkInRepo
      .listByDateRange(start, end)
      .then((next) => {
        cacheRef.current.set(monthKey, next);
        if (!cancelled) setRecords(next);
      })
      .catch((error) => {
        console.warn('[calendar] failed to load month:', error);
      });

    return () => {
      cancelled = true;
    };
  }, [monthKey, visible.year, visible.month]);

  const recordsByDate = useMemo(() => {
    const map = new Map<string, CheckInRecord>();
    for (const record of records) {
      map.set(record.date, record);
    }
    return map;
  }, [records]);

  const weeks = useMemo(() => buildMonthGrid(visible.year, visible.month), [visible.year, visible.month]);
  const selectedRecord = selectedDate ? (recordsByDate.get(selectedDate) ?? null) : null;

  function pageMonth(delta: number) {
    setVisible((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
    setSelectedDate(null);
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.bg }]} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <Text style={[theme.type.h1, { color: theme.colors.ink }]}>
            {FULL_MONTHS[visible.month]} {visible.year}
          </Text>
          <View style={styles.pager}>
            <Pressable accessibilityRole="button" accessibilityLabel="Previous month" onPress={() => pageMonth(-1)} hitSlop={8}>
              <Text style={[theme.type.sub, { color: theme.colors.sub }]}>‹</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Next month" onPress={() => pageMonth(1)} hitSlop={8}>
              <Text style={[theme.type.sub, { color: theme.colors.sub }]}>›</Text>
            </Pressable>
          </View>
        </View>

        <Card>
          <View style={styles.weekRow}>
            {WEEKDAY_LETTERS.map((letter, i) => (
              <Text key={i} style={[styles.weekdayLabel, { color: theme.colors.sub }]}>
                {letter}
              </Text>
            ))}
          </View>
          {weeks.map((week, weekIndex) => (
            <View key={weekIndex} style={styles.weekRow}>
              {week.map((cell, cellIndex) => {
                if (!cell.inMonth || !cell.date) {
                  return <View key={cellIndex} style={styles.dayCell} />;
                }

                const record = recordsByDate.get(cell.date);
                const isToday = cell.date === today;
                const isSelected = cell.date === selectedDate;

                return (
                  <Pressable
                    key={cellIndex}
                    accessibilityRole="button"
                    accessibilityLabel={record ? `${cell.day}, ${STATUS_LABEL[record.dayStatus]}` : String(cell.day)}
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => setSelectedDate(cell.date)}
                    style={styles.dayCell}
                  >
                    <View
                      style={[
                        styles.dayRing,
                        isToday && { borderColor: theme.colors.primary, borderWidth: 1.5 },
                      ]}
                    >
                      <Text style={[styles.dayLabel, { color: theme.colors.ink }]}>{cell.day}</Text>
                    </View>
                    <View
                      style={[
                        styles.dot,
                        record ? { backgroundColor: theme.colors[DAY_STATUS_TONE[record.dayStatus]] } : null,
                      ]}
                    />
                  </Pressable>
                );
              })}
            </View>
          ))}
        </Card>

        <View style={styles.legendRow}>
          {STATUS_ORDER.map((status) => (
            <View key={status} style={styles.legendChip}>
              <View style={[styles.legendDot, { backgroundColor: theme.colors[DAY_STATUS_TONE[status]] }]} />
              <Text style={[styles.legendLabel, { color: theme.colors.sub }]}>{STATUS_LABEL[status]}</Text>
            </View>
          ))}
        </View>

        {selectedDate ? (
          <Card>
            <View style={styles.detailHeaderRow}>
              <Text style={[styles.detailDate, { color: theme.colors.ink }]}>{formatDetailDate(selectedDate)}</Text>
              {selectedRecord ? (
                <Pill label={STATUS_LABEL[selectedRecord.dayStatus]} variant={DAY_STATUS_TONE[selectedRecord.dayStatus]} />
              ) : null}
            </View>
            <Text style={[theme.type.sub, styles.detailSummary, { color: theme.colors.sub }]}>
              {selectedRecord ? summarizeCheckIn(selectedRecord) : 'Nothing logged.'}
            </Text>
          </Card>
        ) : null}

        <Text style={[theme.type.label, { color: theme.colors.sub }]}>Your patterns</Text>
        <Card>
          <Text style={[theme.type.sub, { color: theme.colors.sub }]}>
            Patterns appear after about two weeks of check-ins.
          </Text>
        </Card>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pager: {
    flexDirection: 'row',
    gap: 16,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  weekdayLabel: {
    flex: 1,
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  dayCell: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 4,
  },
  dayRing: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayLabel: {
    fontSize: 12,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  legendChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  legendLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  detailHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailDate: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  detailSummary: {
    marginTop: 3,
  },
});
