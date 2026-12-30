import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import {
  ensureUserProfile,
  loadUserPrivateInfo,
  saveUserPrivateInfo,
  UserPrivateInfo,
} from '../services/firestoreService';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isSigningIn: boolean;
  authError: string | null;
  privateInfo: UserPrivateInfo | null;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  refreshPrivateInfo: () => Promise<UserPrivateInfo | null>;
  updatePrivateInfo: (info: UserPrivateInfo) => Promise<UserPrivateInfo | null>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [privateInfo, setPrivateInfo] = useState<UserPrivateInfo | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          await ensureUserProfile(nextUser);
          const info = await loadUserPrivateInfo(nextUser.uid);
          setPrivateInfo(info);
        } catch (err) {
          console.error('Failed to sync user profile on auth change:', err);
        }
      } else {
        setPrivateInfo(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    } catch (error) {
      const code = (error as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return null;
      }
      if (code === 'auth/popup-blocked') {
        setAuthError('El navegador bloqueó la ventana de inicio de sesión. Permite ventanas emergentes.');
      } else {
        setAuthError('No se pudo iniciar sesión con Google. Inténtalo de nuevo.');
      }
      console.error('Google Sign-In error:', error);
      return null;
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const signOutUser = useCallback(async (): Promise<void> => {
    setAuthError(null);
    try {
      await signOut(auth);
      setPrivateInfo(null);
    } catch (error) {
      console.error('Sign-out error:', error);
      setAuthError('No se pudo cerrar sesión.');
    }
  }, []);

  const refreshPrivateInfo = useCallback(async (): Promise<UserPrivateInfo | null> => {
    if (!auth.currentUser) return null;
    try {
      const info = await loadUserPrivateInfo(auth.currentUser.uid);
      setPrivateInfo(info);
      return info;
    } catch (error) {
      console.error('Failed to refresh private info:', error);
      return null;
    }
  }, []);

  const updatePrivateInfo = useCallback(
    async (info: UserPrivateInfo): Promise<UserPrivateInfo | null> => {
      if (!auth.currentUser || !auth.currentUser.emailVerified) return null;
      const saved = await saveUserPrivateInfo(auth.currentUser.uid, info);
      setPrivateInfo(saved);
      return saved;
    },
    []
  );

  const clearAuthError = useCallback(() => setAuthError(null), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isSigningIn,
        authError,
        privateInfo,
        signInWithGoogle,
        signOutUser,
        refreshPrivateInfo,
        updatePrivateInfo,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
