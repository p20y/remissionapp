import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '../../components';
import type { MedicationRecord } from '../../data/repos/medicationRepo';
import { useTheme } from '../../theme';
import { injectionSiteLabel } from './injectionSites';
import { formatTimeOfDay, nextScheduledTime } from './timeFormat';

const TYPE_LABELS: Record<MedicationRecord['type'], string> = {
  pill: 'Pill',
  liquid: 'Liquid',
  biologic: 'Biologic',
  infusion: 'Infusion',
  injectable: 'Injectable',
};

export interface MedicationCardProps {
  medication: MedicationRecord;
  onPress: () => void;
}

/** List-screen card: name+dose, type, next dose time, and (injectables only) the next rotation site (BACKLOG ST-201 AC #1). */
export function MedicationCard({ medication, onPress }: MedicationCardProps) {
  const theme = useTheme();
  const nextTime = nextScheduledTime(medication.schedule.times);

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${medication.name}, ${TYPE_LABELS[medication.type]}`} onPress={onPress}>
      <Card>
        <View style={styles.headerRow}>
          <Text style={[styles.name, { color: theme.colors.ink }]}>
            {medication.name}
            {medication.dose ? ` · ${medication.dose}` : ''}
          </Text>
          {nextTime ? (
            <Text style={[theme.type.sub, { color: theme.colors.sub }]}>{formatTimeOfDay(nextTime)}</Text>
          ) : null}
        </View>
        <Text style={[theme.type.sub, { color: theme.colors.sub }]}>{TYPE_LABELS[medication.type]}</Text>
        {medication.type === 'injectable' && medication.nextSite ? (
          <Text style={[theme.type.sub, styles.site, { color: theme.colors.sub }]}>
            Next site: <Text style={{ fontWeight: '700' }}>{injectionSiteLabel(medication.nextSite)}</Text>
          </Text>
        ) : null}
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  site: {
    marginTop: 3,
  },
});
