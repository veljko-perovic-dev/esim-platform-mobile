/**
 * The last safety net. An error in a button or a timer does not happen while a screen is being drawn,
 * so an error boundary does not see it.
 */
import { errorService } from '@services/error/ErrorService';
import { ErrorCategory, ErrorSeverity } from '@services/error/types';
import { useEffect } from 'react';

export function useGlobalErrorHandler() {
  useEffect(() => {
    const originalHandler = ErrorUtils.getGlobalHandler();

    ErrorUtils.setGlobalHandler((error: Error, isFatal?: boolean) => {
      errorService.handleError(
        error,
        ErrorCategory.UNKNOWN,
        isFatal ? ErrorSeverity.CRITICAL : ErrorSeverity.HIGH,
        { isFatal }
      );
      // React Native still has to do its part: the red screen in development, the crash report in production.
      originalHandler(error, isFatal);
    });

    return () => ErrorUtils.setGlobalHandler(originalHandler);
  }, []);
}
