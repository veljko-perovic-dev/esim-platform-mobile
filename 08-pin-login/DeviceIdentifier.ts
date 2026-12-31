/**
 * One phone, one id. The server connects a PIN with this id, so the same PIN does not work on another phone.
 */
import * as Application from 'expo-application';
import * as Crypto from 'expo-crypto';
import * as Device from 'expo-device';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const DEVICE_ID_KEY = 'device_identifier';

let cached: string | null = null;

export async function getDeviceIdentifier(): Promise<string> {
  cached ??= (await SecureStore.getItemAsync(DEVICE_ID_KEY)) ?? (await createIdentifier());
  return cached;
}

/**
 * Made once and then only read. If it were made again every time from the phone's data,
 * an update of the operating system would change it, and the user would lose the PIN.
 */
async function createIdentifier(): Promise<string> {
  const systemId =
    Platform.OS === 'ios' ? await Application.getIosIdForVendorAsync() : Application.getAndroidId();

  // The system id does not leave the phone. The server gets only a hash.
  const id = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    [Application.applicationId, Device.modelId, systemId ?? Crypto.randomUUID()].join('|')
  );

  await SecureStore.setItemAsync(DEVICE_ID_KEY, id);
  return id;
}
