import { useEffect, useState } from 'react';

import { checkInRepo, type CheckInRecord } from '../../data/repos/checkInRepo';
import { addDays, toDateString, todayDateString } from '../../lib/dates';

export interface UseRecentCheckInsResult {
  records: CheckInRecord[];
  loading: boolean;
}

/** Live check-ins for the trailing `windowDays` (inclusive of today) — powers Home's banner, stat tiles, and streak (BACKLOG ST-121). */
export function useRecentCheckIns(windowDays: number): UseRecentCheckInsResult {
  const [records, setRecords] = useState<CheckInRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const end = todayDateString();
    const start = toDateString(addDays(new Date(), -(windowDays - 1)));

    setLoading(true);
    const unsubscribe = checkInRepo.subscribeByDateRange(
      start,
      end,
      (next) => {
        setRecords(next);
        setLoading(false);
      },
      (error) => {
        console.warn('[home] check-in subscription error:', error);
        setLoading(false);
      }
    );

    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [windowDays]);

  return { records, loading };
}
