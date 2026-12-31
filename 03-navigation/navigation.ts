/**
 * Every move between screens goes through here, so a route is written as text in one place only.
 * The full class has a method for each screen. These are the ones where the choice matters.
 */
import { router } from 'expo-router';

export class NavigationService {
  // "replace" and not "push" for everything around login. With "push", the back button
  // would return a locked user to the screen that the lock is hiding.
  static navigateToLogin = () => router.replace('/(auth)/login');
  static navigateToPinLogin = () => router.replace('/(auth)/pin-login');
  static navigateToBiometricLogin = () => router.replace('/(auth)/biometric-login');
  static navigateToPinSetupPrompt = () => router.replace('/(auth)/pin-setup-prompt');
  static navigateToHome = () => router.replace('/(tabs)');

  // Here the user expects to come back, so these are "push".
  static navigateToRegister = () => router.push('/(auth)/register');

  static navigateToEsimDetail = (iccid: string) =>
    router.push({ pathname: '/(tabs)/esimDetail/[id]', params: { id: iccid } });

  static navigateToCountryPackages = (countryCode: string) =>
    router.push({ pathname: '/(tabs)/country/[countryCode]', params: { countryCode } });

  // A screen opened from a link has nothing behind it, and the back button must still do something.
  static goBack = () => {
    if (router.canGoBack()) router.back();
    else NavigationService.navigateToHome();
  };
}
