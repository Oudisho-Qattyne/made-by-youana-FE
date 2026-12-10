import { ApiClient } from './ApiClient'
import { createLocalTokenStore } from './tokenStore'

/** One token store for the app: ApiClient and AuthProvider must share it. */
export const authTokenStore = createLocalTokenStore()

/** Shared client for the whole app. Repositories receive it, never build one. */
export const apiClient = new ApiClient({
  baseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api',
  tokenStore: authTokenStore,
})

export { ApiClient } from './ApiClient'
export type {
  ApiClientOptions,
  HttpMethod,
  QueryParams,
  QueryValue,
  RequestOptions,
} from './ApiClient'
export { ApiError, isApiError } from './errors'
export type { ApiErrorInit } from './errors'
export {
  TOKEN_STORAGE_KEY,
  createLocalTokenStore,
  createMemoryTokenStore,
} from './tokenStore'
export type { TokenPair, TokenStore } from './tokenStore'
