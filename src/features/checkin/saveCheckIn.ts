import type { CheckInDraft } from './CheckInDraft';
import { draftToCheckInWrite } from './draftToCheckIn';
import { checkInRepo } from '../../data/repos/checkInRepo';

export async function saveCheckIn(draft: CheckInDraft): Promise<string> {
  return checkInRepo.upsertByDate(draftToCheckInWrite(draft));
}
