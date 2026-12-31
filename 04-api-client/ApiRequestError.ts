/**
 * A request that failed. The message is already translated and can be shown to the user.
 * The status stays with it, because the rest of the app decides by the number and not by the text.
 */
export class ApiRequestError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }

  /** The request itself is wrong, so sending it again would give the same answer. */
  get isClientError(): boolean {
    return this.status >= 400 && this.status < 500;
  }
}
