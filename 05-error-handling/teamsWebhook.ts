/**
 * Sends serious errors from a user's phone to our chat, so we know about them before the user writes to support.
 */
import { ErrorSeverity, type AppError } from '@services/error/types';
import { logger } from '@utils/logger';
import Constants from 'expo-constants';
import * as Device from 'expo-device';

const TEAMS_WEBHOOK_URL: string | undefined = Constants.expoConfig?.extra?.TEAMS_WEBHOOK_URL;

const REPEAT_AFTER_MS = 30_000;
const lastSent = new Map<string, number>();

export async function sendErrorToTeams(error: AppError): Promise<void> {
  if (!TEAMS_WEBHOOK_URL || !shouldSend(error)) return;

  try {
    await fetch(TEAMS_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: error.message,
        category: error.category,
        severity: error.severity,
        time: error.timestamp.toISOString(),
        context: error.context,
        stack: error.originalError?.stack,
        device: { model: Device.modelName, os: `${Device.osName} ${Device.osVersion}` },
      }),
    });
  } catch (sendError) {
    // Only a log. If this were reported as an error, it would call itself again and again.
    logger.debug('Could not send the error report:', sendError);
  }
}

function shouldSend(error: AppError): boolean {
  if (__DEV__) return false;
  if (error.severity !== ErrorSeverity.HIGH && error.severity !== ErrorSeverity.CRITICAL) return false;

  // A list that fails refreshes by itself. Without this, one phone could fill the whole channel.
  const key = `${error.category}-${error.message}`;
  const now = Date.now();
  if (now - (lastSent.get(key) ?? 0) < REPEAT_AFTER_MS) return false;

  lastSent.set(key, now);
  return true;
}
