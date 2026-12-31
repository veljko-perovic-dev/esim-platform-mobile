/**
 * The main file. Expo Router starts the app from here, and every screen is rendered inside it.
 * It decides what has to be ready first: errors, then the device check, then the shared state, then the screens.
 */
import AuthGate from '@components/auth/AuthGate';
import { ErrorBoundary } from '@components/error/ErrorBoundary';
import SecurityGate from '@components/security/SecurityGate';
import { AppModal } from '@components/ui/AppModal';
import { OfflineBanner } from '@components/ui/OfflineBanner';
import { getThemeVars } from '@hooks/theme';
import { useGlobalErrorHandler } from '@hooks/useGlobalErrorHandler';
import { useModal } from '@services/ModalService';
import { networkMonitor } from '@services/NetworkMonitor';
import { useThemeContext } from '@services/ThemeContext';
import { ErrorProvider } from '@services/error/ErrorContext';
import { AppProviders } from '@services/providers/AppProviders';
import { Stack } from 'expo-router';
import { vars } from 'nativewind';
import React, { useEffect } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import '../global.css';
import '../i18n';

function AppInner() {
  const { colorScheme, isOrgTheme } = useThemeContext();
  const { currentModal, hideModal } = useModal();

  useGlobalErrorHandler();

  // Screens use color names, not colors. A company theme or dark mode only changes the values here.
  const theme = vars(getThemeVars(colorScheme, isOrgTheme));

  return (
    <SafeAreaView style={[{ flex: 1 }, theme]} edges={['left', 'right']}>
      <AuthGate />

      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(checkout)" />
        <Stack.Screen name="(profile)" />
        <Stack.Screen name="(support)" />
        <Stack.Screen name="(legal)" />
      </Stack>

      <AppModal modal={currentModal} onClose={hideModal} />
    </SafeAreaView>
  );
}

export default function RootLayout() {
  useEffect(() => {
    networkMonitor.start();
    return () => networkMonitor.stop();
  }, []);

  return (
    <SafeAreaProvider>
      {/* Errors are first, so a crash in anything below still ends on a screen and not in a closed app. */}
      <ErrorProvider>
        <ErrorBoundary>
          {/* On a rooted or jailbroken phone nothing below is created, so the login tokens are never read. */}
          <SecurityGate>
            <AppProviders>
              <OfflineBanner />
              <AppInner />
            </AppProviders>
          </SecurityGate>
        </ErrorBoundary>
      </ErrorProvider>
    </SafeAreaProvider>
  );
}
