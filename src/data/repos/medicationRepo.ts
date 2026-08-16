import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { ref as storageRef, uploadBytes } from 'firebase/storage';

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
import { materializeDoses } from '../../lib/materializeDoses';
import { toDateString } from '../../lib/dates';
import { storage } from '../firebase';
import { omitUndefined } from './omitUndefined';
import { parseDocument } from './parseDocument';
import { userCollection } from './paths';
import { requireUid } from './requireUid';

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

/** Deterministic dose-doc id so materializing is naturally idempotent — no query-then-check race, just a get-then-set-if-absent. */
function doseDocId(date: string, time: string): string {
  return `${date}_${time}`;
}

function scheduledForTimestamp(date: string, time: string): Timestamp {
  const [hour, minute] = time.split(':').map(Number);
  const at = new Date(`${date}T00:00:00`);
  at.setHours(hour, minute, 0, 0);
  return Timestamp.fromDate(at);
}

async function fetchDosesInRange(medId: string, startDate: string, endDate: string): Promise<DoseRecord[]> {
  const start = Timestamp.fromDate(new Date(`${startDate}T00:00:00`));
  const end = Timestamp.fromDate(new Date(`${endDate}T23:59:59.999`));
  const snap = await getDocs(query(dosesCol(medId), where('scheduledFor', '>=', start), where('scheduledFor', '<=', end)));
  return snap.docs
    .map((item) => ({ id: item.id, ...parseDocument(doseSchema, item.ref.path, item.data()) }))
    .sort((a, b) => a.scheduledFor.seconds - b.scheduledFor.seconds);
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

  async listDosesForDate(medId: string, date: string): Promise<DoseRecord[]> {
    return fetchDosesInRange(medId, date, date);
  },

  async listDosesInRange(medId: string, startDate: string, endDate: string): Promise<DoseRecord[]> {
    return fetchDosesInRange(medId, startDate, endDate);
  },

  /**
   * Lazily creates any of `date`'s dose docs that don't exist yet, from the
   * medication's own schedule (BACKLOG ST-203 AC #2) — safe to call every
   * time the list screen loads/refocuses, since the deterministic doc id
   * means an already-materialized dose (and its `takenAt`) is never
   * touched. Returns every dose for that date, sorted by time.
   */
  async materializeDosesForDate(med: MedicationRecord, date: string): Promise<DoseRecord[]> {
    const createdDate = toDateString(new Date(med.createdAt.seconds * 1000));
    const slots = materializeDoses({ schedule: med.schedule, createdDate }, date);

    await Promise.all(
      slots.map(async (slot) => {
        const ref = doc(dosesCol(med.id), doseDocId(date, slot.time));
        const snap = await getDoc(ref);
        if (snap.exists()) return;
        await setDoc(ref, {
          scheduledFor: scheduledForTimestamp(date, slot.time),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      })
    );

    return fetchDosesInRange(med.id, date, date);
  },

  async markDoseTaken(medId: string, doseId: string, takenAt: Date = new Date()): Promise<void> {
    await updateDoc(doc(dosesCol(medId), doseId), {
      takenAt: Timestamp.fromDate(takenAt),
      updatedAt: serverTimestamp(),
    });
  },

  /** Clears `takenAt` — intentionally a hard clear (Firestore's `deleteField()`), not `updateDose`, which only ever sets fields it's given. */
  async undoDoseTaken(medId: string, doseId: string): Promise<void> {
    await updateDoc(doc(dosesCol(medId), doseId), {
      takenAt: deleteField(),
      updatedAt: serverTimestamp(),
    });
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

  /**
   * A postDoseLogs id, generated client-side without writing anything yet.
   * ST-204's photo upload needs the log's own id *before* the log exists
   * (the Storage path is `users/{uid}/postDose/{docId}.jpg`) — allocate it
   * here, upload against it, then create the doc at that same id via
   * `createPostDoseLogWithId`.
   */
  newPostDoseLogId(medId: string): string {
    return doc(postDoseCol(medId)).id;
  },

  async createPostDoseLogWithId(medId: string, logId: string, input: PostDoseLogWrite): Promise<void> {
    const parsed = postDoseLogWriteSchema.parse(input);
    await setDoc(doc(postDoseCol(medId), logId), {
      ...omitUndefined(parsed),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  },

  /**
   * Uploads a post-dose photo to `users/{uid}/postDose/{logId}.jpg` and
   * returns the storage *path* — never a public URL (BACKLOG ST-204 AC #3).
   * Callers read it back with Storage's `getDownloadURL` only when actually
   * displaying it, keeping the doc itself free of any shareable link.
   */
  async uploadPostDoseLogPhoto(logId: string, localUri: string): Promise<string> {
    const path = `users/${requireUid()}/postDose/${logId}.jpg`;
    const response = await fetch(localUri);
    const blob = await response.blob();
    await uploadBytes(storageRef(storage, path), blob, { contentType: 'image/jpeg' });
    return path;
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
