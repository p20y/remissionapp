import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';

import {
  doseSchema,
  doseWriteSchema,
  medicationSchema,
  medicationWriteSchema,
  postDoseLogSchema,
  postDoseLogWriteSchema,
  type Dose,
  type DoseWrite,
  type Medication,
  type MedicationWrite,
  type PostDoseLog,
  type PostDoseLogWrite,
} from '../models';
import { omitUndefined } from './omitUndefined';
import { parseDocument } from './parseDocument';
import { userCollection } from './paths';

export type MedicationRecord = Medication & { id: string };
export type DoseRecord = Dose & { id: string };
export type PostDoseLogRecord = PostDoseLog & { id: string };

export type DoseCreate = Omit<DoseWrite, 'scheduledFor' | 'takenAt'> & {
  scheduledFor: Date | DoseWrite['scheduledFor'];
  takenAt?: Date | DoseWrite['takenAt'];
};

function col() {
  return userCollection('medications');
}

function dosesCol(medId: string) {
  return collection(col(), medId, 'doses');
}

function postDoseCol(medId: string) {
  return collection(col(), medId, 'postDoseLogs');
}

function toTimestamp(value: Date | { seconds: number; nanoseconds: number }): Timestamp {
  if (value instanceof Date) return Timestamp.fromDate(value);
  return new Timestamp(value.seconds, value.nanoseconds);
}

export const medicationRepo = {
  async get(id: string): Promise<MedicationRecord | null> {
    const ref = doc(col(), id);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return { id: snap.id, ...parseDocument(medicationSchema, ref.path, snap.data()) };
  },

  async create(input: MedicationWrite): Promise<string> {
    const parsed = medicationWriteSchema.parse(input);
    const ref = await addDoc(col(), {
      ...omitUndefined(parsed),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  },

  async update(id: string, patch: Partial<MedicationWrite>): Promise<void> {
    const parsed = medicationWriteSchema.partial().parse(patch);
    await updateDoc(doc(col(), id), {
      ...omitUndefined(parsed),
      updatedAt: serverTimestamp(),
    });
  },

  async list(): Promise<MedicationRecord[]> {
    const snap = await getDocs(col());
    return snap.docs.map((item) => ({
      id: item.id,
      ...parseDocument(medicationSchema, item.ref.path, item.data()),
    }));
  },

  /**
   * Deletes the medication doc and every doc in its `doses`/`postDoseLogs`
   * subcollections first — Firestore never cascade-deletes subcollections
   * on its own, so skipping this would leave them orphaned under a
   * medication id nothing references anymore (BACKLOG ST-201 AC #5/#7).
   */
  async delete(id: string): Promise<void> {
    const [dosesSnap, postDoseSnap] = await Promise.all([getDocs(dosesCol(id)), getDocs(postDoseCol(id))]);
    await Promise.all([
      ...dosesSnap.docs.map((item) => deleteDoc(item.ref)),
      ...postDoseSnap.docs.map((item) => deleteDoc(item.ref)),
    ]);
    await deleteDoc(doc(col(), id));
  },

  async getDose(medId: string, doseId: string): Promise<DoseRecord | null> {
    const ref = doc(dosesCol(medId), doseId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return { id: snap.id, ...parseDocument(doseSchema, ref.path, snap.data()) };
  },

  async createDose(medId: string, input: DoseCreate): Promise<string> {
    const { scheduledFor, takenAt, ...rest } = input;
    const parsed = doseWriteSchema.omit({ scheduledFor: true, takenAt: true }).parse(rest);
    const payload: Record<string, unknown> = {
      ...omitUndefined(parsed),
      scheduledFor: toTimestamp(scheduledFor),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (takenAt !== undefined) {
      payload.takenAt = toTimestamp(takenAt);
    }
    const ref = await addDoc(dosesCol(medId), payload);
    return ref.id;
  },

  async updateDose(medId: string, doseId: string, patch: Partial<DoseCreate>): Promise<void> {
    const { scheduledFor, takenAt, ...rest } = patch;
    const parsed = doseWriteSchema.omit({ scheduledFor: true, takenAt: true }).partial().parse(rest);
    const payload: Record<string, unknown> = {
      ...omitUndefined(parsed),
      updatedAt: serverTimestamp(),
    };
    if (scheduledFor !== undefined) payload.scheduledFor = toTimestamp(scheduledFor);
    if (takenAt !== undefined) payload.takenAt = toTimestamp(takenAt);
    await updateDoc(doc(dosesCol(medId), doseId), payload);
  },

  async getPostDoseLog(medId: string, logId: string): Promise<PostDoseLogRecord | null> {
    const ref = doc(postDoseCol(medId), logId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return { id: snap.id, ...parseDocument(postDoseLogSchema, ref.path, snap.data()) };
  },

  async createPostDoseLog(medId: string, input: PostDoseLogWrite): Promise<string> {
    const parsed = postDoseLogWriteSchema.parse(input);
    const ref = await addDoc(postDoseCol(medId), {
      ...omitUndefined(parsed),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  },

  async updatePostDoseLog(
    medId: string,
    logId: string,
    patch: Partial<PostDoseLogWrite>
  ): Promise<void> {
    const parsed = postDoseLogWriteSchema.partial().parse(patch);
    await updateDoc(doc(postDoseCol(medId), logId), {
      ...omitUndefined(parsed),
      updatedAt: serverTimestamp(),
    });
  },
};
