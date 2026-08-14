import { collection, doc } from 'firebase/firestore';

import { db } from '../firebase';
import { requireUid } from './requireUid';

export function userDocRef() {
  return doc(db, 'users', requireUid());
}

export function userCollection(name: string) {
  return collection(db, 'users', requireUid(), name);
}
