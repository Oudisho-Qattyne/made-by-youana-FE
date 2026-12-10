/**
 * One error type for every failed API call.
 *
 * DRF responds with `{"detail": "..."}` for general failures and with
 * `{"field": ["message"]}` for validation; both are normalised here so screens
 * can decide between a field message and a toast without guessing shapes.
 */
export interface ApiErrorInit {
  status: number
  message: string
  code?: string
  fieldErrors?: Record<string, string[]>
  details?: unknown
}

export class ApiError extends Error {
  /** HTTP status, or 0 when the request never reached the server. */
  readonly status: number
  readonly code?: string
  readonly fieldErrors: Record<string, string[]>
  readonly details?: unknown

  constructor(init: ApiErrorInit) {
    super(init.message)
    this.name = 'ApiError'
    this.status = init.status
    this.code = init.code
    this.fieldErrors = init.fieldErrors ?? {}
    this.details = init.details
  }

  get isUnauthorized(): boolean {
    return this.status === 401
  }

  get isForbidden(): boolean {
    return this.status === 403
  }

  get isNotFound(): boolean {
    return this.status === 404
  }

  get isValidationError(): boolean {
    return this.status === 400 || this.status === 422
  }

  get isNetworkError(): boolean {
    return this.status === 0
  }

  /** First message for a field, if the server flagged one. */
  fieldError(field: string): string | undefined {
    return this.fieldErrors[field]?.[0]
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}
