import type { CheckIn, CheckInWrite } from '../../data/models/checkIn';
import { computeDayStatus } from '../../lib/dayStatus';
import type { CheckInDraft } from './CheckInDraft';

export function draftToCheckInWrite(draft: CheckInDraft): CheckInWrite {
  return {
    date: draft.date,
    isFlare: draft.isFlare,
    pain: draft.pain,
    fatigue: draft.fatigue,
    bodyMap: draft.bodyMap,
    descriptors: draft.descriptors,
    stool: draft.stool,
    symptoms: draft.symptoms,
    teen: draft.teen,
    waterGlasses: draft.waterGlasses,
    weight: draft.weight,
    weightUnit: draft.weightUnit,
    foodNote: draft.foodNote,
    notes: draft.notes,
    mood: draft.mood,
    dayStatus: computeDayStatus(draft),
  };
}

export function checkInToDraft(record: CheckIn, isFlare: boolean): CheckInDraft {
  return {
    date: record.date,
    isFlare: isFlare || record.isFlare,
    pain: record.pain,
    fatigue: record.fatigue,
    bodyMap: record.bodyMap,
    descriptors: record.descriptors,
    stool: record.stool,
    symptoms: record.symptoms,
    teen: record.teen,
    waterGlasses: record.waterGlasses,
    weight: record.weight,
    weightUnit: record.weightUnit,
    foodNote: record.foodNote,
    notes: record.notes,
    mood: record.mood,
  };
}
