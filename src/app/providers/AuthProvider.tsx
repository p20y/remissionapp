import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { type User, onAuthStateChanged, signInAnonymously as firebaseSignInAnonymously } from 'firebase/auth';

import { auth } from '../../data/firebase';

export interface AuthContextValue {
  user: User | null;
  initializing: boolean;
  signInAnonymously: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (next) => {
      setUser(next);
      if (next) {
        console.log(`[auth] uid ${next.uid}`);
      }
      setInitializing(false);
    });
    return unsubscribe;
  }, []);

  const signInAnonymously = useCallback(async () => {
    await firebaseSignInAnonymously(auth);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, initializing, signInAnonymously }),
    [user, initializing, signInAnonymously]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
