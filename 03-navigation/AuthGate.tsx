/**
 * The only place that decides whether the user may see a screen.
 * Screens do not check the login themselves, so a new screen is protected from the start.
 */
import { useAuth, useAuthFlow, useLock, useSecurity } from '@services/auth';
import { NavigationService } from '@utils/navigation';
import { useSegments } from 'expo-router';
import { useEffect } from 'react';

// Auth screens that a logged-in user can still have a reason to be on.
const ALLOWED_WHEN_LOGGED_IN = new Set(['biometric-login', 'pin-login', 'pin-setup', 'pin-setup-prompt']);

export default function AuthGate() {
  const { isChecking, session } = useAuth();
  const { biometricEnabled, hasPin, isSecurityLoading } = useSecurity();
  const { locked, preferPinFallback } = useLock();
  const { pinSetupMode, forgotPinMode, pinSkipped, pinJustSet } = useAuthFlow();

  const [group = '', screen = ''] = useSegments() as string[];
  const inAuth = group === '(auth)';

  useEffect(() => {
    // Until both answers are here, any decision could send a logged-in user to the login screen.
    if (isChecking || isSecurityLoading) return;

    // 1. Not logged in. A user with a PIN does not have to type the password again.
    if (!session) {
      if (!inAuth) {
        if (hasPin) NavigationService.navigateToPinLogin();
        else NavigationService.navigateToLogin();
      }
      return;
    }

    // 2. Logged in, but the app is locked. Face ID or a fingerprint first, then the PIN.
    if (locked) {
      if (biometricEnabled && !preferPinFallback) {
        if (screen !== 'biometric-login') NavigationService.navigateToBiometricLogin();
      } else if (hasPin) {
        if (!forgotPinMode && screen !== 'pin-login') NavigationService.navigateToPinLogin();
      } else if (!pinSetupMode && screen !== 'pin-setup-prompt') {
        NavigationService.navigateToPinSetupPrompt();
      }
      return;
    }

    // 3. No PIN yet. Offer it, and do not ask again if the user said no.
    if (!hasPin && !inAuth && !pinSkipped && !pinJustSet) {
      NavigationService.navigateToPinSetupPrompt();
      return;
    }

    // 4. Everything is fine, so there is no reason to stay on the login screen.
    if (inAuth && !ALLOWED_WHEN_LOGGED_IN.has(screen)) {
      NavigationService.navigateToHome();
    }
  }, [
    isChecking,
    isSecurityLoading,
    session,
    locked,
    biometricEnabled,
    hasPin,
    preferPinFallback,
    inAuth,
    screen,
    pinSetupMode,
    forgotPinMode,
    pinSkipped,
    pinJustSet,
  ]);

  return null;
}
