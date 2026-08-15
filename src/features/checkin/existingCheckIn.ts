import type { CheckIn } from '../../data/models/checkIn';
import { checkInRepo } from '../../data/repos/checkInRepo';

/** Soft-fail so a missing emulator/network never blocks opening the wizard. */
export async function fetchExistingCheckIn(date: string): Promise<CheckIn | null> {
  try {
    return await checkInRepo.getByDate(date);
  } catch (error) {
    console.warn('[checkin] failed to load existing check-in:', error);
    return null;
  }
}
