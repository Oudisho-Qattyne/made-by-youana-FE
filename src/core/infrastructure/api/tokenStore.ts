export interface TokenPair {
  access: string
  refresh: string
}

export interface TokenStore {
  getAccessToken(): string | null
  getRefreshToken(): string | null
  setTokens(tokens: { access?: string | null; refresh?: string | null }): void
  clear(): void
}

export const TOKEN_STORAGE_KEY = 'mby.auth.tokens'

function readPair(storage: Storage): TokenPair | null {
  try {
    const raw = storage.getItem(TOKEN_STORAGE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      typeof (parsed as TokenPair).access === 'string' &&
      typeof (parsed as TokenPair).refresh === 'string'
    ) {
      return parsed as TokenPair
    }
  } catch {
    /* corrupt or unavailable storage is treated as signed out */
  }
  return null
}

/**
 * Browser token store. Only JWTs are kept here — no card data exists in this
 * project and no secrets beyond the token pair are ever stored client-side.
 */
export function createLocalTokenStore(storage?: Storage): TokenStore {
  const target = () => storage ?? window.localStorage

  return {
    getAccessToken: () => readPair(target())?.access ?? null,
    getRefreshToken: () => readPair(target())?.refresh ?? null,
    setTokens: ({ access, refresh }) => {
      try {
        const current = readPair(target())
        const next: TokenPair = {
          access: access ?? current?.access ?? '',
          refresh: refresh ?? current?.refresh ?? '',
        }
        target().setItem(TOKEN_STORAGE_KEY, JSON.stringify(next))
      } catch {
        /* ignore storage failures */
      }
    },
    clear: () => {
      try {
        target().removeItem(TOKEN_STORAGE_KEY)
      } catch {
        /* ignore storage failures */
      }
    },
  }
}

/** For tests and non-browser hosts. */
export function createMemoryTokenStore(initial?: Partial<TokenPair>): TokenStore {
  let pair: TokenPair | null =
    initial?.access && initial.refresh
      ? { access: initial.access, refresh: initial.refresh }
      : null

  return {
    getAccessToken: () => pair?.access ?? null,
    getRefreshToken: () => pair?.refresh ?? null,
    setTokens: ({ access, refresh }) => {
      pair = {
        access: access ?? pair?.access ?? '',
        refresh: refresh ?? pair?.refresh ?? '',
      }
    },
    clear: () => {
      pair = null
    },
  }
}
