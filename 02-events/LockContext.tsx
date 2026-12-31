/**
 * Decides when the app is locked and asks for a PIN, Face ID or a fingerprint.
 * Everything it knows about the user and the PIN comes from events, so it does not depend on AuthContext or SecurityContext.
 */
import { AppEvents } from '@services/events/AppEvents';
import { appEventEmitter } from '@services/events/EventEmitter';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

interface LockContextValue {
  locked: boolean;
  preferPinFallback: boolean;
  unlockApp: () => void;
  preferPinForThisLock: () => void;
}

const LockContext = createContext<LockContextValue | null>(null);

// Long enough to copy a code from an email and come back without typing the PIN again.
const BACKGROUND_LOCK_MS = 5 * 60 * 1000;

export const LockProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [hasSession, setHasSession] = useState(false);
  // null means "not checked yet". Without it, the app would treat a user with a PIN as a user without one for a moment.
  const [hasPin, setHasPin] = useState<boolean | null>(null);
  const [biometricEnabled, setBiometricEnabled] = useState(false);

  const [locked, setLocked] = useState(false);
  const [preferPinFallback, setPreferPinFallback] = useState(false);
  const [startHandled, setStartHandled] = useState(false);

  const lastBackgroundAt = useRef<number | null>(null);
  const canLock = hasSession && (hasPin === true || biometricEnabled);

  useEffect(() => {
    const unsubscribers = [
      appEventEmitter.subscribe(AppEvents.AUTH_STATUS_CHANGED, ({ session }) => setHasSession(session !== null)),
      appEventEmitter.subscribe(AppEvents.SECURITY_PIN_STATUS_CHANGED, ({ hasPin: value }) => setHasPin(value)),
      appEventEmitter.subscribe(AppEvents.SECURITY_BIOMETRIC_STATUS_CHANGED, ({ biometricEnabled: value }) =>
        setBiometricEnabled(value)
      ),
      // Someone who has just typed a password does not have to type a PIN right after it.
      appEventEmitter.subscribe(AppEvents.AUTH_LOGIN_SUCCESS, () => setStartHandled(true)),
      appEventEmitter.subscribe(AppEvents.AUTH_LOGOUT, () => {
        setLocked(false);
        setPreferPinFallback(false);
        setStartHandled(false);
      }),
    ];
    return () => unsubscribers.forEach(unsubscribe => unsubscribe());
  }, []);

  // The app was opened and there is a saved session: lock it once.
  useEffect(() => {
    if (hasPin !== null && canLock && !startHandled) {
      setLocked(true);
      setStartHandled(true);
    }
  }, [hasPin, canLock, startHandled]);

  // A timer would stop while the app is in the background, so the time is compared when the user comes back.
  useEffect(() => {
    const onChange = (state: AppStateStatus) => {
      if (state === 'background') {
        lastBackgroundAt.current = Date.now();
        return;
      }
      if (state !== 'active') return;

      const leftAt = lastBackgroundAt.current;
      lastBackgroundAt.current = null;

      if (canLock && leftAt !== null && Date.now() - leftAt >= BACKGROUND_LOCK_MS) {
        setLocked(true);
        setPreferPinFallback(false);
      }
    };

    const subscription = AppState.addEventListener('change', onChange);
    return () => subscription.remove();
  }, [canLock]);

  const unlockApp = useCallback(() => {
    setLocked(false);
    setPreferPinFallback(false);
    setStartHandled(true);
  }, []);

  const preferPinForThisLock = useCallback(() => setPreferPinFallback(true), []);

  const value = useMemo(
    () => ({ locked, preferPinFallback, unlockApp, preferPinForThisLock }),
    [locked, preferPinFallback, unlockApp, preferPinForThisLock]
  );

  return <LockContext.Provider value={value}>{children}</LockContext.Provider>;
};

export function useLock() {
  const ctx = useContext(LockContext);
  if (!ctx) throw new Error('useLock must be used within LockProvider');
  return ctx;
}
