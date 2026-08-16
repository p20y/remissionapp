import {
  Timestamp,
  addDoc,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';

import {
  dateStringSchema,
  mealLogSchema,
  mealLogWriteSchema,
  type DateString,
  type MealLog,
  type MealLogWrite,
} from '../models';
import { omitUndefined } from './omitUndefined';
import { parseDocument } from './parseDocument';
import { userCollection } from './paths';

export type MealLogRecord = MealLog & { id: string };

export type MealLogCreate = Omit<MealLogWrite, 'time'> & { time: Date | MealLogWrite['time'] };

function col() {
  return userCollection('mealLogs');
}

function toTimestamp(time: MealLogCreate['time']): Timestamp {
  if (time instanceof Date) return Timestamp.fromDate(time);
  return new Timestamp(time.seconds, time.nanoseconds);
}

export const mealLogRepo = {
  async get(id: string): Promise<MealLogRecord | null> {
    const ref = doc(col(), id);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return { id: snap.id, ...parseDocument(mealLogSchema, ref.path, snap.data()) };
  },

  async create(input: MealLogCreate): Promise<string> {
    const { time, ...rest } = input;
    const parsed = mealLogWriteSchema.omit({ time: true }).parse(rest);
    const ref = await addDoc(col(), {
      ...omitUndefined(parsed),
      time: toTimestamp(time),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  },

  async update(id: string, patch: Partial<MealLogCreate>): Promise<void> {
    const { time, ...rest } = patch;
    const parsed = mealLogWriteSchema.omit({ time: true }).partial().parse(rest);
    const payload: Record<string, unknown> = {
      ...omitUndefined(parsed),
      updatedAt: serverTimestamp(),
    };
    if (time !== undefined) {
      payload.time = toTimestamp(time);
    }
    await updateDoc(doc(col(), id), payload);
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(col(), id));
  },

  async listByDateRange(startDate: DateString, endDate: DateString): Promise<MealLogRecord[]> {
    const start = dateStringSchema.parse(startDate);
    const end = dateStringSchema.parse(endDate);
    const snap = await getDocs(
      query(col(), where('date', '>=', start), where('date', '<=', end), orderBy('date', 'asc'))
    );
    return snap.docs.map((item) => ({
      id: item.id,
      ...parseDocument(mealLogSchema, item.ref.path, item.data()),
    }));
  },
};
