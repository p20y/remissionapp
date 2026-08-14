import { auth } from '../firebase';

/** uid always comes from the signed-in session — never a caller-supplied argument. */
export function requireUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Not authenticated');
  }
  return uid;
}
