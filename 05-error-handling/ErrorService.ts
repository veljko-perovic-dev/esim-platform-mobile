/**
 * Every error in the app ends here: from the API, from a service, from a screen that crashed.
 * It decides what the user will read, and sends the details to the log and to the team.
 */
import { logger } from '@utils/logger';
import { sanitizeErrorContext } from '@utils/sanitization';
import { sendErrorToTeams } from '@utils/teamsWebhook';
import { t } from 'i18next';
import { AppError, ErrorCategory, ErrorSeverity } from './types';

type ErrorListener = (error: AppError) => void;

// The API sends these sentences only in English, and the app has four languages.
const KNOWN_SERVER_MESSAGES: Record<string, string> = {
  'invalid credentials': 'auth.login_incorrect_credentials',
  'email already exists': 'auth.register_email_exists',
  'username already exists': 'auth.register_username_exists',
};

class ErrorService {
  private listeners: ErrorListener[] = [];

  handleError(
    error: Error,
    category: ErrorCategory = ErrorCategory.UNKNOWN,
    severity: ErrorSeverity = ErrorSeverity.MEDIUM,
    context: Record<string, unknown> = {}
  ): AppError {
    const appError: AppError = {
      id: `error_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`,
      message: error.message,
      userMessage: this.getUserMessage(error.message, category, context.status),
      category,
      severity,
      timestamp: new Date(),
      // Cleaned before it is stored, so no one who gets this object can log an email or a PIN by mistake.
      context: sanitizeErrorContext(context),
      originalError: error,
    };

    logger.event(this.getLogLevel(severity), 'app_error', { ...appError, stack: error.stack });
    this.listeners.forEach(listener => listener(appError));
    // Not awaited. The user should not wait for our report to be sent.
    void sendErrorToTeams(appError);

    return appError;
  }

  /** ErrorProvider listens here and shows the message on the screen. */
  subscribe(listener: ErrorListener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private getUserMessage(message: string, category: ErrorCategory, status: unknown): string {
    const lowerMessage = message.toLowerCase();
    const known = Object.entries(KNOWN_SERVER_MESSAGES).find(([text]) => lowerMessage.includes(text));
    if (known) return t(known[1]);

    if (status === 404) return t('errors.resource_not_found');
    if (status === 403) return t('errors.access_denied');

    switch (category) {
      case ErrorCategory.NETWORK:
        return t('errors.network_connection_problem');
      case ErrorCategory.SERVER:
        return t('errors.server_error');
      case ErrorCategory.AUTHENTICATION:
        return t('errors.session_expired');
      case ErrorCategory.VALIDATION:
      case ErrorCategory.BUSINESS_LOGIC:
        // These explain what to fix, so the user gets them as they are. "HTTP 400" explains nothing.
        return message.startsWith('HTTP') ? t('errors.generic') : message;
      default:
        return t('errors.generic');
    }
  }

  private getLogLevel(severity: ErrorSeverity) {
    if (severity === ErrorSeverity.HIGH || severity === ErrorSeverity.CRITICAL) return 'error';
    return severity === ErrorSeverity.MEDIUM ? 'warn' : 'info';
  }
}

export const errorService = new ErrorService();
