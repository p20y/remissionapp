import {
  addDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';

import {
  checkInSchema,
  checkInWriteSchema,
  dateStringSchema,
  type CheckIn,
  type CheckInWrite,
  type DateString,
} from '../models';
import { omitUndefined } from './omitUndefined';
import { parseDocument } from './parseDocument';
import { userCollection } from './paths';

export type CheckInRecord = CheckIn & { id: string };

function col() {
  return userCollection('checkIns');
}

export const checkInRepo = {
  async get(id: string): Promise<CheckInRecord | null> {
    const ref = doc(col(), id);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return { id: snap.id, ...parseDocument(checkInSchema, ref.path, snap.data()) };
  },

  async create(input: CheckInWrite): Promise<string> {
    const parsed = checkInWriteSchema.parse(input);
    const ref = await addDoc(col(), {
      ...omitUndefined(parsed),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  },

  async update(id: string, patch: Partial<CheckInWrite>): Promise<void> {
    const parsed = checkInWriteSchema.partial().parse(patch);
    const ref = doc(col(), id);
    await updateDoc(ref, {
      ...omitUndefined(parsed),
      updatedAt: serverTimestamp(),
    });
  },

  async getByDate(date: DateString): Promise<CheckInRecord | null> {
    const parsed = dateStringSchema.parse(date);
    const snap = await getDocs(query(col(), where('date', '==', parsed)));
    const first = snap.docs[0];
    if (!first) return null;
    return { id: first.id, ...parseDocument(checkInSchema, first.ref.path, first.data()) };
  },

  /** One check-in per calendar day: update the existing doc when present. */
  async upsertByDate(input: CheckInWrite): Promise<string> {
    const existing = await checkInRepo.getByDate(input.date);
    if (existing) {
      await checkInRepo.update(existing.id, input);
      return existing.id;
    }
    return checkInRepo.create(input);
  },

  async listByDateRange(startDate: DateString, endDate: DateString): Promise<CheckInRecord[]> {
    const start = dateStringSchema.parse(startDate);
    const end = dateStringSchema.parse(endDate);
    const snap = await getDocs(
      query(col(), where('date', '>=', start), where('date', '<=', end), orderBy('date', 'asc'))
    );
    return snap.docs.map((item) => ({
      id: item.id,
      ...parseDocument(checkInSchema, item.ref.path, item.data()),
    }));
  },

  /**
   * Live version of `listByDateRange` — Home (ST-121 AC #7) uses this so it
   * reflects a check-in the moment it's created/edited (e.g. via
   * `upsertByDate`), without any manual refetch. Returns the unsubscribe fn.
   */
  subscribeByDateRange(
    startDate: DateString,
    endDate: DateString,
    onNext: (records: CheckInRecord[]) => void,
    onError?: (error: unknown) => void
  ): () => void {
    const start = dateStringSchema.parse(startDate);
    const end = dateStringSchema.parse(endDate);
    const q = query(col(), where('date', '>=', start), where('date', '<=', end), orderBy('date', 'asc'));
    return onSnapshot(
      q,
      (snap) => {
        try {
          onNext(
            snap.docs.map((item) => ({
              id: item.id,
              ...parseDocument(checkInSchema, item.ref.path, item.data()),
            }))
          );
        } catch (error) {
          onError?.(error);
        }
      },
      (error) => onError?.(error)
    );
  },
};
