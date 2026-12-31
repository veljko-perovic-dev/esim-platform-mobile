/**
 * Gets a new pair of tokens when the old one has expired.
 */
import { ApiRoutes } from '@api-client/ApiRoutes';
import { AppEvents } from '@services/events/AppEvents';
import { appEventEmitter } from '@services/events/EventEmitter';
import { clearSession, loadSession, saveSession } from '@services/SessionService';
import { hasStringProperty } from '@type-utils/typeGuards';
import { getConfiguration } from '@utils/configuration';
import { getAccessExpiryMs } from '@utils/jwt';

const { API_BASE_URL, API_TIMEOUT } = getConfiguration();

let inFlight: Promise<boolean> | null = null;

/**
 * Returns true when there is a new token and the request can be sent again.
 *
 * The first screen sends several requests at once, and with an old token all of them get 401.
 * A refresh token works only once, so the second refresh would fail and log the user out.
 * That is why all of them wait for the same one.
 */
export function refreshSession(): Promise<boolean> {
  inFlight ??= sendRefresh().finally(() => {
    inFlight = null;
  });
  return inFlight;
}

async function sendRefresh(): Promise<boolean> {
  const session = await loadSession();
  if (!session) return false;

  // Plain fetch and not our client. The client refreshes on 401, so here it would wait for itself.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_TIMEOUT);

  try {
    const response = await fetch(`${API_BASE_URL}/${ApiRoutes.tokens.refresh}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bearer_token: session.accessToken, refresh_token: session.refreshToken }),
      signal: controller.signal,
    });

    // The server refused the token, so there is nothing left to try.
    // A 500 is not a refusal: the server has a problem, and the user should stay logged in.
    if (response.status >= 400 && response.status < 500) {
      await clearSession();
      appEventEmitter.emit(AppEvents.AUTH_LOGOUT, {});
      return false;
    }
    if (!response.ok) return false;

    const data: unknown = await response.json();
    if (!hasStringProperty(data, 'bearer_token') || !hasStringProperty(data, 'refresh_token')) return false;

    await saveSession({
      ...session,
      accessToken: data.bearer_token,
      refreshToken: data.refresh_token,
      expiresAt: getAccessExpiryMs(data.bearer_token),
    });
    return true;
  } catch {
    // No connection. The refresh token is probably still good, so the session is kept for the next try.
    return false;
  } finally {
    clearTimeout(timeout);
  }
}
