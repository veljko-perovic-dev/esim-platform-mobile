/**
 * Two questions about every error: what kind it is, which decides what the user reads,
 * and how serious it is, which decides whether we get a message about it.
 */
export enum ErrorCategory {
  /** The server never answered. */
  NETWORK = 'network',
  /** The server answered, and the problem is on its side. */
  SERVER = 'server',
  AUTHENTICATION = 'authentication',
  VALIDATION = 'validation',
  BUSINESS_LOGIC = 'business_logic',
  SECURITY = 'security',
  UNKNOWN = 'unknown',
}

export enum ErrorSeverity {
  /** The user does not even notice. */
  LOW = 'low',
  /** The user made a mistake or can try again. */
  MEDIUM = 'medium',
  /** The user cannot finish what they started. */
  HIGH = 'high',
  /** A screen or the whole app crashed. */
  CRITICAL = 'critical',
}

export interface AppError {
  id: string;
  /** For us: goes to the log. */
  message: string;
  /** For the user: translated, without technical details. */
  userMessage: string;
  category: ErrorCategory;
  severity: ErrorSeverity;
  timestamp: Date;
  context?: Record<string, unknown>;
  originalError?: Error;
}
