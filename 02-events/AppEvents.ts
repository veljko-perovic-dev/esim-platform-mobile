/**
 * Everything that one part of the app can tell the others, and what comes with each message.
 */
import type { Session } from '@services/SessionService';

export const AppEvents = {
  AUTH_STATUS_CHANGED: 'auth:status-changed',
  AUTH_LOGIN_SUCCESS: 'auth:login-success',
  AUTH_LOGOUT: 'auth:logout',

  SECURITY_PIN_STATUS_CHANGED: 'security:pin-status-changed',
  SECURITY_BIOMETRIC_STATUS_CHANGED: 'security:biometric-status-changed',

  ORG_STATUS_CHANGED: 'org:status-changed',

  ORDER_COMPLETED: 'order:completed',
  ESIM_UPDATED: 'esim:updated',

  NETWORK_STATUS_CHANGED: 'network:status-changed',
} as const;

export interface AppEventPayloads {
  [AppEvents.AUTH_STATUS_CHANGED]: { session: Session | null; isAuthenticated: boolean };
  [AppEvents.AUTH_LOGIN_SUCCESS]: { session: Session };
  [AppEvents.AUTH_LOGOUT]: Record<string, never>;

  [AppEvents.SECURITY_PIN_STATUS_CHANGED]: { hasPin: boolean };
  [AppEvents.SECURITY_BIOMETRIC_STATUS_CHANGED]: { biometricEnabled: boolean };

  [AppEvents.ORG_STATUS_CHANGED]: { isOrgUser: boolean };

  [AppEvents.ORDER_COMPLETED]: { orderId: string };
  [AppEvents.ESIM_UPDATED]: { esimId: string };

  [AppEvents.NETWORK_STATUS_CHANGED]: { isConnected: boolean; isInternetReachable: boolean };
}
