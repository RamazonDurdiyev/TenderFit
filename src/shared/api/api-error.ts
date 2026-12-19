/**
 * Every failure from the API layer is an ApiError with a stable `code`.
 * Server codes come from the backend error envelope; the client adds
 * NETWORK, TIMEOUT and CONTRACT_MISMATCH.
 */

export type ClientErrorCode = 'NETWORK' | 'TIMEOUT' | 'CONTRACT_MISMATCH';
export type ServerErrorCode =
  | 'VALIDATION_ERROR'
  | 'INVALID_LOT_REFERENCE'
  | 'LOT_NOT_FOUND'
  | 'NO_DATA'
  | 'INTERNAL_ERROR';
export type ApiErrorCode = ClientErrorCode | ServerErrorCode | (string & {});

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  /** HTTP status, or 0 when no response was received. */
  readonly status: number;

  constructor(code: ApiErrorCode, status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }

  /** Worth retrying automatically: the request never got a usable answer. */
  get isTransient(): boolean {
    return this.code === 'NETWORK' || this.code === 'TIMEOUT' || this.status >= 500;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
