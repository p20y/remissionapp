import {
  addDoc,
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
  aiSummarySchema,
  aiSummaryWriteSchema,
  dateStringSchema,
  type AiSummary,
  type AiSummaryWrite,
  type DateString,
} from '../models';
import { omitUndefined } from './omitUndefined';
import { parseDocument } from './parseDocument';
import { userCollection } from './paths';

export type AiSummaryRecord = AiSummary & { id: string };

function col() {
  return userCollection('aiSummaries');
}

export const aiSummaryRepo = {
  async get(id: string): Promise<AiSummaryRecord | null> {
    const ref = doc(col(), id);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return { id: snap.id, ...parseDocument(aiSummarySchema, ref.path, snap.data()) };
  },

  async create(input: AiSummaryWrite): Promise<string> {
    const parsed = aiSummaryWriteSchema.parse(input);
    const ref = await addDoc(col(), {
      ...omitUndefined(parsed),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  },

  async update(id: string, patch: Partial<AiSummaryWrite>): Promise<void> {
    const parsed = aiSummaryWriteSchema.partial().parse(patch);
    await updateDoc(doc(col(), id), {
      ...omitUndefined(parsed),
      updatedAt: serverTimestamp(),
    });
  },

  async listByDateRange(startDate: DateString, endDate: DateString): Promise<AiSummaryRecord[]> {
    const start = dateStringSchema.parse(startDate);
    const end = dateStringSchema.parse(endDate);
    const snap = await getDocs(
      query(
        col(),
        where('rangeStart', '>=', start),
        where('rangeStart', '<=', end),
        orderBy('rangeStart', 'asc')
      )
    );
    return snap.docs.map((item) => ({
      id: item.id,
      ...parseDocument(aiSummarySchema, item.ref.path, item.data()),
    }));
  },
};
