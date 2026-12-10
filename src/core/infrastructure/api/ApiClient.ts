import { ApiError } from './errors'
import type { TokenStore } from './tokenStore'

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
export type QueryValue = string | number | boolean | null | undefined
export type QueryParams = Record<string, QueryValue | QueryValue[]>

export interface ApiClientOptions {
  /** e.g. `/api` in development (proxied by Vite) or a full origin in production. */
  baseUrl: string
  tokenStore: TokenStore
  fetchImpl?: typeof fetch
  /** Path on the API that exchanges a refresh token for an access token. */
  refreshPath?: string
  /** Called after a 401 that could not be refreshed (session ended). */
  onUnauthorized?: () => void
}

export interface RequestOptions {
  method?: HttpMethod
  body?: unknown
  query?: QueryParams
  headers?: Record<string, string>
  signal?: AbortSignal
  /** Attach the access token and retry once after a refresh. Defaults to true. */
  auth?: boolean
}

const DEFAULT_REFRESH_PATH = '/auth/refresh/'

function joinUrl(baseUrl: string, path: string): string {
  if (/^https?:\/\//i.test(path)) return path
  const base = baseUrl.replace(/\/+$/, '')
  return `${base}${path.startsWith('/') ? path : `/${path}`}`
}

function withQuery(url: string, query?: QueryParams): string {
  if (!query) return url
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item === undefined || item === null || item === '') continue
        params.append(key, String(item))
      }
    } else {
      params.append(key, String(value))
    }
  }
  const search = params.toString()
  if (!search) return url
  return `${url}${url.includes('?') ? '&' : '?'}${search}`
}

function serializeBody(body: unknown, headers: Headers): BodyInit | undefined {
  if (body === undefined || body === null) return undefined
  if (
    body instanceof FormData ||
    body instanceof Blob ||
    body instanceof URLSearchParams ||
    typeof body === 'string'
  ) {
    return body
  }
  headers.set('Content-Type', 'application/json')
  return JSON.stringify(body)
}

function toStringArray(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(toStringArray)
  if (value && typeof value === 'object') {
    return Object.values(value).flatMap(toStringArray)
  }
  return []
}

interface ErrorShape {
  message?: string
  code?: string
  fieldErrors: Record<string, string[]>
}

function readErrorShape(details: unknown): ErrorShape {
  const fieldErrors: Record<string, string[]> = {}
  if (!details || typeof details !== 'object') {
    return {
      message: typeof details === 'string' && details ? details : undefined,
      fieldErrors,
    }
  }

  const record = details as Record<string, unknown>
  for (const [key, value] of Object.entries(record)) {
    if (key === 'detail' || key === 'message' || key === 'code') continue
    const messages = toStringArray(value)
    if (messages.length > 0) fieldErrors[key] = messages
  }

  const message =
    typeof record.detail === 'string'
      ? record.detail
      : typeof record.message === 'string'
        ? record.message
        : undefined

  return {
    message,
    code: typeof record.code === 'string' ? record.code : undefined,
    fieldErrors,
  }
}

function fallbackMessage(response: Response): string {
  if (response.status === 401) return 'Your session has ended. Please sign in again.'
  if (response.status === 403) return 'You do not have access to this action.'
  if (response.status === 404) return 'That item could not be found.'
  if (response.status >= 500) return 'The server could not complete the request.'
  return response.statusText || `Request failed with status ${response.status}.`
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  const text = await response.text().catch(() => '')
  let details: unknown = text || undefined
  if (text) {
    try {
      details = JSON.parse(text)
    } catch {
      details = text
    }
  }
  const shape = readErrorShape(details)
  return new ApiError({
    status: response.status,
    message: shape.message ?? fallbackMessage(response),
    code: shape.code,
    fieldErrors: shape.fieldErrors,
    details,
  })
}

async function readBody<T>(response: Response): Promise<T> {
  if (response.status === 204 || response.status === 205) return undefined as T
  const contentType = response.headers.get('content-type') ?? ''
  const text = await response.text()
  if (!text) return undefined as T
  if (contentType.includes('application/json')) return JSON.parse(text) as T
  return text as T
}

/**
 * Fetch wrapper with JWT attach, single-flight refresh and one 401 retry.
 * Every failure leaves as an `ApiError`.
 */
export class ApiClient {
  private readonly baseUrl: string
  private readonly tokenStore: TokenStore
  private readonly fetchImpl: typeof fetch
  private readonly refreshPath: string
  private readonly onUnauthorized?: () => void
  private unauthorizedHandler: (() => void) | null = null
  private refreshPromise: Promise<string | null> | null = null

  constructor(options: ApiClientOptions) {
    this.baseUrl = options.baseUrl
    this.tokenStore = options.tokenStore
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch.bind(globalThis)
    this.refreshPath = options.refreshPath ?? DEFAULT_REFRESH_PATH
    this.onUnauthorized = options.onUnauthorized
  }

  get baseURL(): string {
    return this.baseUrl
  }

  /**
   * Subscribes the UI session (AuthProvider) to expired sessions. Returns an
   * unsubscribe function so a remounting provider does not stack handlers.
   */
  setUnauthorizedHandler(handler: (() => void) | null): () => void {
    this.unauthorizedHandler = handler
    return () => {
      if (this.unauthorizedHandler === handler) this.unauthorizedHandler = null
    }
  }

  private notifyUnauthorized() {
    this.unauthorizedHandler?.()
    this.onUnauthorized?.()
  }

  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const {
      method = 'GET',
      body,
      query,
      headers: extraHeaders,
      signal,
      auth = true,
    } = options

    const send = (accessToken: string | null): Promise<Response> => {
      const headers = new Headers(extraHeaders)
      headers.set('Accept', 'application/json')
      if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`)

      return this.fetchImpl(withQuery(joinUrl(this.baseUrl, path), query), {
        method,
        headers,
        body: serializeBody(body, headers),
        signal,
      })
    }

    let response: Response
    try {
      response = await send(auth ? this.tokenStore.getAccessToken() : null)
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') throw error
      throw new ApiError({
        status: 0,
        message: 'Could not reach the server. Check your connection and try again.',
        details: error,
      })
    }

    if (response.status === 401 && auth) {
      const refreshedToken = await this.refreshAccessToken()
      if (refreshedToken) {
        response = await send(refreshedToken)
        if (response.status === 401) {
          this.tokenStore.clear()
          this.notifyUnauthorized()
        }
      } else {
        this.tokenStore.clear()
        this.notifyUnauthorized()
      }
    }

    if (!response.ok) throw await parseErrorResponse(response)
    return readBody<T>(response)
  }

  get<T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) {
    return this.request<T>(path, { ...options, method: 'GET' })
  }

  post<T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, 'method' | 'body'>,
  ) {
    return this.request<T>(path, { ...options, method: 'POST', body })
  }

  put<T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, 'method' | 'body'>,
  ) {
    return this.request<T>(path, { ...options, method: 'PUT', body })
  }

  patch<T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, 'method' | 'body'>,
  ) {
    return this.request<T>(path, { ...options, method: 'PATCH', body })
  }

  delete<T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) {
    return this.request<T>(path, { ...options, method: 'DELETE' })
  }

  /** Exchanges the stored refresh token; concurrent callers share one request. */
  private refreshAccessToken(): Promise<string | null> {
    if (this.refreshPromise) return this.refreshPromise

    const refresh = this.tokenStore.getRefreshToken()
    if (!refresh) return Promise.resolve(null)

    this.refreshPromise = (async () => {
      try {
        const response = await this.fetchImpl(
          joinUrl(this.baseUrl, this.refreshPath),
          {
            method: 'POST',
            headers: {
              Accept: 'application/json',
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ refresh }),
          },
        )
        if (!response.ok) return null

        const data = (await response.json()) as {
          access?: string
          refresh?: string
        }
        if (!data.access) return null

        this.tokenStore.setTokens({
          access: data.access,
          refresh: data.refresh ?? refresh,
        })
        return data.access
      } catch {
        return null
      } finally {
        this.refreshPromise = null
      }
    })()

    return this.refreshPromise
  }
}
