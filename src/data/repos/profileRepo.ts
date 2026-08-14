import { getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';

import { profileSchema, profileWriteSchema, type Profile, type ProfileWrite } from '../models';
import { omitUndefined } from './omitUndefined';
import { parseDocument } from './parseDocument';
import { userDocRef } from './paths';

export const profileRepo = {
  async get(): Promise<Profile | null> {
    const ref = userDocRef();
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return parseDocument(profileSchema, ref.path, snap.data());
  },

  async create(input: ProfileWrite): Promise<void> {
    const parsed = profileWriteSchema.parse(input);
    const ref = userDocRef();
    await setDoc(ref, {
      ...omitUndefined(parsed),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  },

  async update(patch: Partial<ProfileWrite>): Promise<void> {
    const parsed = profileWriteSchema.partial().parse(patch);
    await updateDoc(userDocRef(), {
      ...omitUndefined(parsed),
      updatedAt: serverTimestamp(),
    });
  },
};
