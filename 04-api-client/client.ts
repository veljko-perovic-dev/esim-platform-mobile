/**
 * Every request to the API goes through this file. Screens and services never call fetch.
 * It adds the token and the device, stops a request that takes too long, renews an expired login
 * and turns every failure into an ApiRequestError.
 */
import { getDeviceIdentifier } from '@services/DeviceIdentifier';
import { errorService } from '@services/error/ErrorService';
import { ErrorCategory, ErrorSeverity } from '@services/error/types';
import { isSessionValid, loadSession } from '@services/SessionService';
import { refreshSession } from '@services/TokenRefreshService';
import { hasArrayProperty, hasStringProperty, isObject } from '@type-utils/typeGuards';
import { getConfiguration } from '@utils/configuration';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { ApiRequestError } from './ApiRequestError';
import { ApiRoutes } from './ApiRoutes';

const { API_BASE_URL, API_TIMEOUT } = getConfiguration();

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
}

interface ApiResponse {
  ok: boolean;
  status: number;
  data: unknown;
}

// Here 401 means "wrong password" or "wrong PIN". A new token would not help.
const LOGIN_ROUTES: string[] = [ApiRoutes.auth.login, ApiRoutes.auth.pinLogin];

async function buildHeaders(hasBody: boolean): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    Accept: 'application/json, application/problem+json',
    // The API requires these, because it keeps track of the devices that each user has.
    'X-Device-Id': await getDeviceIdentifier(),
    'X-Device-Name': Device.modelName ?? 'Unknown device',
    'X-Device-Type': Platform.OS === 'ios' ? 'iOS' : 'Android',
  };
  if (hasBody) headers['Content-Type'] = 'application/json';

  const session = await loadSession();
  if (session && isSessionValid(session)) headers.Authorization = `Bearer ${session.accessToken}`;

  return headers;
}

async function doFetch(path: string, { method = 'GET', body }: RequestOptions): Promise<Response> {
  // fetch has no time limit in React Native. On a bad connection the user would look at a spinner forever.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_TIMEOUT);

  try {
    return await fetch(`${API_BASE_URL}/${path}`, {
      method,
      headers: await buildHeaders(body !== undefined),
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (error) {
    const reason = controller.signal.aborted ? 'Request timeout' : 'No answer from the server';
    const reported = errorService.handleError(
      new Error(reason, { cause: error }),
      ErrorCategory.NETWORK,
      ErrorSeverity.MEDIUM,
      { path, method }
    );
    // Status 0 means that the server never answered.
    throw new ApiRequestError(reported.userMessage, 0);
  } finally {
    clearTimeout(timeout);
  }
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    // A proxy in front of the API can answer with an HTML page.
    return text;
  }
}

/** For the few places where a status such as 404 is an answer and not an error. */
export async function requestRaw(path: string, options: RequestOptions = {}): Promise<ApiResponse> {
  let response = await doFetch(path, options);

  if (response.status === 401 && !LOGIN_ROUTES.includes(path) && (await refreshSession())) {
    response = await doFetch(path, options);
  }

  return { ok: response.ok, status: response.status, data: await readBody(response) };
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { ok, status, data } = await requestRaw(path, options);
  if (ok) return data as T;

  // Reported once, here. Services that catch this error do not report it again.
  const reported = errorService.handleError(
    new Error(extractErrorMessage(data) || `HTTP ${status}`),
    getErrorCategory(status),
    status >= 500 ? ErrorSeverity.HIGH : ErrorSeverity.MEDIUM,
    { path, status, method: options.method ?? 'GET' }
  );
  throw new ApiRequestError(reported.userMessage, status);
}

function getErrorCategory(status: number): ErrorCategory {
  if (status === 401 || status === 403) return ErrorCategory.AUTHENTICATION;
  if (status >= 500) return ErrorCategory.SERVER;
  return ErrorCategory.VALIDATION;
}

/** The API answers in two shapes: one sentence in "detail", or a list with one reason for each wrong field. */
function extractErrorMessage(data: unknown): string {
  if (!isObject(data)) return '';
  if (hasStringProperty(data, 'detail')) return data.detail;

  if (hasArrayProperty(data, 'errors')) {
    return data.errors
      .map(error => (hasStringProperty(error, 'reason') ? error.reason : ''))
      .filter(Boolean)
      .join(' ');
  }
  return '';
}

export const api = { request, requestRaw };
