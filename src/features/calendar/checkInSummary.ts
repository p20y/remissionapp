export interface SummarizableCheckIn {
  pain: number;
  isFlare: boolean;
  stool: { frequencyCount: number };
}

/** "Pain 6 · 5 bathroom visits · flare logged" (BACKLOG ST-131 AC #4). */
export function summarizeCheckIn(record: SummarizableCheckIn): string {
  const parts = [
    `Pain ${record.pain}`,
    record.stool.frequencyCount === 1 ? '1 bathroom visit' : `${record.stool.frequencyCount} bathroom visits`,
  ];
  if (record.isFlare) {
    parts.push('flare logged');
  }
  return parts.join(' · ');
}
