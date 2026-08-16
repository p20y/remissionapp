import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '../../components';
import type { DoseRecord, MedicationRecord } from '../../data/repos/medicationRepo';
import { useTheme } from '../../theme';
import { DoseRow } from './DoseRow';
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
  /** Today's materialized dose slots for this medication, if any (BACKLOG ST-203). */
  doses?: DoseRecord[];
  onPress: () => void;
  onMarkDoseTaken?: (doseId: string) => void;
  onUndoDoseTaken?: (doseId: string) => void;
  onEditPostDoseLog?: (doseId: string) => void;
}

/** List-screen card: name+dose, type, next dose time, (injectables only) the next rotation site (ST-201 AC #1), and today's dose rows (ST-203 AC #1). */
export function MedicationCard({
  medication,
  doses = [],
  onPress,
  onMarkDoseTaken,
  onUndoDoseTaken,
  onEditPostDoseLog,
}: MedicationCardProps) {
  const theme = useTheme();
  const nextTime = nextScheduledTime(medication.schedule.times);

  return (
    <Card>
      <Pressable accessibilityRole="button" accessibilityLabel={`${medication.name}, ${TYPE_LABELS[medication.type]}`} onPress={onPress}>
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
      </Pressable>

      {doses.length > 0 ? (
        <View style={[styles.doses, { borderTopColor: theme.colors.line }]}>
          {doses.map((dose) => (
            <DoseRow
              key={dose.id}
              dose={dose}
              onMarkTaken={() => onMarkDoseTaken?.(dose.id)}
              onUndoTaken={() => onUndoDoseTaken?.(dose.id)}
              onEditPostDoseLog={() => onEditPostDoseLog?.(dose.id)}
            />
          ))}
        </View>
      ) : null}
    </Card>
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
  doses: {
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    gap: 2,
  },
});
