/**
 * PIN requests. The API uses snake_case, so the names are changed here, before the rest of the app sees them.
 */
import { ApiRequestError } from '@api-client/ApiRequestError';
import { ApiRoutes } from '@api-client/ApiRoutes';
import { api } from '@api-client/client';
import type { AuthResponse } from '@models/AuthModels';
import { hasNumberProperty } from '@type-utils/typeGuards';
import { createPinSchema, pinLoginSchema } from '@validation/authSchemas';

export interface PinLockStatus {
  isLocked: boolean;
  remainingAttempts: number;
  lockExpiresAt: Date | null;
}

export async function createPin(pin: string, deviceId: string): Promise<void> {
  // Checked on the phone first, so the user sees the mistake without waiting for the server.
  const body = createPinSchema.parse({ pin, device_id: deviceId });
  await api.request(ApiRoutes.auth.pinCreate, { method: 'POST', body });
}

export async function loginWithPin(pin: string, deviceId: string): Promise<AuthResponse> {
  const body = pinLoginSchema.parse({ pin, device_id: deviceId });
  const raw = await api.request<{
    bearer_token: string;
    refresh_token: string;
    user: { id: string; full_name: string; email: string; request_password_change: boolean };
  }>(ApiRoutes.auth.pinLogin, { method: 'POST', body });

  return {
    bearerToken: raw.bearer_token,
    refreshToken: raw.refresh_token,
    requiresTwoFactor: false,
    user: {
      id: raw.user.id,
      fullName: raw.user.full_name,
      email: raw.user.email,
      requestPasswordChange: raw.user.request_password_change,
      isTwoFactorEnabled: false,
    },
  };
}

/**
 * Returns null only when the server says that this phone has no PIN.
 * If there is no answer, it throws. "I do not know" must not look like "there is no PIN":
 * then turning off the internet would be enough to open the app without one.
 */
export async function getPinLockStatus(deviceId: string): Promise<PinLockStatus | null> {
  const { ok, status, data } = await api.requestRaw(
    `${ApiRoutes.auth.pinLockStatus}?device_id=${encodeURIComponent(deviceId)}`
  );

  if (status === 404) return null;
  if (!ok || !hasNumberProperty(data, 'remaining_attempts')) {
    throw new ApiRequestError('PIN status is not available', status);
  }

  const raw = data as { is_locked: boolean; remaining_attempts: number; lock_expires_on_utc?: string };
  return {
    isLocked: raw.is_locked,
    remainingAttempts: raw.remaining_attempts,
    lockExpiresAt: raw.lock_expires_on_utc ? new Date(raw.lock_expires_on_utc) : null,
  };
}
