import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, authFetch, logOut, signInWithGoogle } from '@/src/lib/firebase';
import type { AuthSessionState, AuthUser, CollegeSummary } from '@/src/types/placeprep';

interface AuthContextValue extends AuthSessionState {
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const initialState: AuthSessionState = {
  loading: true,
  firebaseSignedIn: false,
  registered: false,
  canClaimSuperAdmin: false,
  firebaseInfo: null,
  user: null,
  college: null,
  error: null,
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthSessionState>(initialState);

  const syncBackendSession = useCallback(async (fbUser: User | null) => {
    if (!fbUser) {
      setState({
        loading: false,
        firebaseSignedIn: false,
        registered: false,
        canClaimSuperAdmin: false,
        firebaseInfo: null,
        user: null,
        college: null,
        error: null,
      });
      return;
    }

    try {
      const response = await authFetch('/api/v1/auth/me');
      const data = (await response.json()) as {
        registered?: boolean;
        canClaimSuperAdmin?: boolean;
        firebase?: {
          uid: string;
          email: string;
          name: string;
          picture: string | null;
        };
        user?: AuthUser;
        college?: CollegeSummary | null;
        error?: { message: string };
      };

      if (!response.ok) {
        throw new Error(data.error?.message || 'Unable to verify PlacePrep account.');
      }

      if (!data.registered) {
        setState({
          loading: false,
          firebaseSignedIn: true,
          registered: false,
          canClaimSuperAdmin: Boolean(data.canClaimSuperAdmin),
          firebaseInfo: data.firebase ?? {
            uid: fbUser.uid,
            email: fbUser.email ?? '',
            name: fbUser.displayName ?? '',
            picture: fbUser.photoURL,
          },
          user: null,
          college: null,
          error: null,
        });
        return;
      }

      setState({
        loading: false,
        firebaseSignedIn: true,
        registered: true,
        canClaimSuperAdmin: false,
        firebaseInfo: {
          uid: fbUser.uid,
          email: fbUser.email ?? '',
          name: fbUser.displayName ?? '',
          picture: fbUser.photoURL,
        },
        user: data.user ?? null,
        college: data.college ?? null,
        error: null,
      });
    } catch (error) {
      setState((prev) => ({
        ...prev,
        loading: false,
        firebaseSignedIn: true,
        error: error instanceof Error ? error.message : 'Session synchronization failed.',
      }));
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      setState((prev) => ({ ...prev, loading: true, error: null }));
      void syncBackendSession(fbUser);
    });
    return () => unsubscribe();
  }, [syncBackendSession]);

  const signIn = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      await signInWithGoogle();
    } catch (error) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Sign-in could not be completed.',
      }));
    }
  }, []);

  const signOut = useCallback(async () => {
    await logOut();
  }, []);

  const refreshSession = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true }));
    await syncBackendSession(auth.currentUser);
  }, [syncBackendSession]);

  return (
    <AuthContext.Provider value={{ ...state, signIn, signOut, refreshSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
