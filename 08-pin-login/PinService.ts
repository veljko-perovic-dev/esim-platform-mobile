/**
 * PIN rules on the phone. The PIN itself is never saved here, not even as a hash.
 */
import { createPin, getPinLockStatus, loginWithPin } from '@api-client/PinEndpoints';
import { getDeviceIdentifier } from '@services/DeviceIdentifier';
import { saveSession, sessionFromAuthResponse } from '@services/SessionService';
import * as SecureStore from 'expo-secure-store';

// Only a yes or no, so the app knows whether to open the PIN screen or the login screen.
const PIN_EXISTS_KEY = 'pin_exists';

export type PinResult =
  | { type: 'ok' }
  | { type: 'wrong'; attemptsLeft: number }
  | { type: 'locked'; until: Date }
  | { type: 'unavailable' };

export async function setPin(pin: string): Promise<void> {
  await createPin(pin, await getDeviceIdentifier());
  await SecureStore.setItemAsync(PIN_EXISTS_KEY, 'true');
}

/** The server decides. What is saved on the phone is used only when the server cannot be reached. */
export async function hasPin(): Promise<boolean> {
  try {
    const status = await getPinLockStatus(await getDeviceIdentifier());

    if (status) await SecureStore.setItemAsync(PIN_EXISTS_KEY, 'true');
    else await SecureStore.deleteItemAsync(PIN_EXISTS_KEY);

    return status !== null;
  } catch {
    return (await SecureStore.getItemAsync(PIN_EXISTS_KEY)) === 'true';
  }
}

export async function verifyPin(pin: string): Promise<PinResult> {
  const deviceId = await getDeviceIdentifier();

  try {
    // A PIN is a full login with new tokens, and not only a lock on the screen.
    // That is why it also works when the old session has expired.
    const response = await loginWithPin(pin, deviceId);
    await saveSession(sessionFromAuthResponse(response));
    return { type: 'ok' };
  } catch {
    return explainFailure(deviceId);
  }
}

/** The phone does not count attempts. A counter here could be reset by installing the app again. */
async function explainFailure(deviceId: string): Promise<PinResult> {
  try {
    const status = await getPinLockStatus(deviceId);
    if (!status) return { type: 'unavailable' };

    if (status.isLocked && status.lockExpiresAt) return { type: 'locked', until: status.lockExpiresAt };
    return { type: 'wrong', attemptsLeft: status.remainingAttempts };
  } catch {
    // No connection. Telling the user that the PIN is wrong would be a lie, and they would start guessing.
    return { type: 'unavailable' };
  }
}
