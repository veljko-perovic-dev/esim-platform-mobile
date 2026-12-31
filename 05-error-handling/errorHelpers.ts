/**
 * What services call in their catch blocks.
 */
import { ApiRequestError } from '@api-client/ApiRequestError';
import { errorService } from './ErrorService';
import { ErrorCategory, ErrorSeverity } from './types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function handleError<T extends (...args: any[]) => any>(
  operation: T,
  error: unknown,
  category: ErrorCategory = ErrorCategory.UNKNOWN,
  severity: ErrorSeverity = ErrorSeverity.MEDIUM,
  context?: Record<string, unknown>
): void {
  // The API client has already shown and reported this one. Without this line, a failed request
  // is reported again by every layer that catches it.
  if (error instanceof ApiRequestError) return;

  errorService.handleError(error instanceof Error ? error : new Error(String(error)), category, severity, {
    operation: operation.name,
    ...context,
  });
}
