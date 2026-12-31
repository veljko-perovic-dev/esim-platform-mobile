/**
 * Who is logged in. It announces every change and does not know who listens.
 */
import { loginUser } from '@services/AuthService';
import { clearSession, isSessionValid, loadSession, type Session } from '@services/SessionService';
import { handleError } from '@services/error/errorHelpers';
import { ErrorCategory, ErrorSeverity } from '@services/error/types';
import { AppEvents } from '@services/events/AppEvents';
import { appEventEmitter } from '@services/events/EventEmitter';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

interface AuthContextValue {
  session: Session | null;
  isChecking: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [isChecking, setIsChecking] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const stored = await loadSession();
      setSession(isSessionValid(stored) ? stored : null);
    } catch (error) {
      handleError(refreshSession, error, ErrorCategory.AUTHENTICATION, ErrorSeverity.MEDIUM);
      setSession(null);
    }
  }, []);

  useEffect(() => {
    refreshSession().finally(() => setIsChecking(false));
  }, [refreshSession]);

  useEffect(() => {
    appEventEmitter.emit(AppEvents.AUTH_STATUS_CHANGED, { session, isAuthenticated: session !== null });
  }, [session]);

  // Logout does not come only from the button. The API client also ends the session when the server
  // refuses the refresh token, and it cannot use a React hook. That is why this listens to the event too.
  useEffect(() => appEventEmitter.subscribe(AppEvents.AUTH_LOGOUT, () => setSession(null)), []);

  const login = useCallback(async (email: string, password: string) => {
    const newSession = await loginUser(email, password);
    setSession(newSession);
    appEventEmitter.emit(AppEvents.AUTH_LOGIN_SUCCESS, { session: newSession });
  }, []);

  const logout = useCallback(async () => {
    await clearSession();
    appEventEmitter.emit(AppEvents.AUTH_LOGOUT, {});
  }, []);

  const value = useMemo(
    () => ({ session, isChecking, login, logout, refreshSession }),
    [session, isChecking, login, logout, refreshSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
