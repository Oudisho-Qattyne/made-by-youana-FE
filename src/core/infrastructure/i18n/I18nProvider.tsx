import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import type { ReactNode } from 'react'

import { ar } from './dictionaries/ar'
import { en } from './dictionaries/en'
import { nl } from './dictionaries/nl'
import type {
  Direction,
  Language,
  LanguageOption,
  TranslateValues,
  TranslationKey,
} from './types'

const STORAGE_KEY = 'mby.language'

export const LANGUAGES: LanguageOption[] = [
  { value: 'ar', label: 'العربية', dir: 'rtl' },
  { value: 'en', label: 'English', dir: 'ltr' },
  { value: 'nl', label: 'Nederlands', dir: 'ltr' },
]

const DICTIONARIES: Record<Language, Record<string, string>> = { ar, en, nl }

const STORAGE_FALLBACK: Language = 'en'

function isLanguage(value: unknown): value is Language {
  return value === 'ar' || value === 'en' || value === 'nl'
}

function normalizeLanguage(input: string | null | undefined): Language | null {
  if (!input) return null
  const base = input.toLowerCase().split('-')[0]
  return isLanguage(base) ? base : null
}

function detectLanguage(): Language {
  try {
    const stored = normalizeLanguage(window.localStorage.getItem(STORAGE_KEY))
    if (stored) return stored
  } catch {
    /* storage may be unavailable (private mode) */
  }
  const preferred = window.navigator.languages ?? [window.navigator.language]
  for (const candidate of preferred) {
    const match = normalizeLanguage(candidate)
    if (match) return match
  }
  return STORAGE_FALLBACK
}

function directionFor(language: Language): Direction {
  return LANGUAGES.find((option) => option.value === language)?.dir ?? 'ltr'
}

function interpolate(template: string, values?: TranslateValues): string {
  if (!values) return template
  return template.replace(/\{\{(\w+)\}\}/g, (match, key: string) =>
    values[key] === undefined ? match : String(values[key]),
  )
}

export interface I18nContextValue {
  language: Language
  direction: Direction
  isRtl: boolean
  languages: LanguageOption[]
  setLanguage: (language: Language) => void
  t: (key: TranslationKey, values?: TranslateValues) => string
}

const I18nContext = createContext<I18nContextValue | null>(null)

export interface I18nProviderProps {
  children: ReactNode
  defaultLanguage?: Language
}

export function I18nProvider({ children, defaultLanguage }: I18nProviderProps) {
  const [language, setLanguageState] = useState<Language>(
    () => defaultLanguage ?? detectLanguage(),
  )
  const direction = directionFor(language)

  useEffect(() => {
    const root = document.documentElement
    root.lang = language
    root.dir = direction
  }, [language, direction])

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* ignore storage failures */
    }
  }, [])

  const t = useCallback(
    (key: TranslationKey, values?: TranslateValues) => {
      const template = DICTIONARIES[language][key] ?? en[key] ?? key
      return interpolate(template, values)
    },
    [language],
  )

  const value = useMemo<I18nContextValue>(
    () => ({
      language,
      direction,
      isRtl: direction === 'rtl',
      languages: LANGUAGES,
      setLanguage,
      t,
    }),
    [language, direction, setLanguage, t],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useLanguage(): I18nContextValue {
  const context = useContext(I18nContext)
  if (!context) {
    throw new Error('useLanguage must be used inside <I18nProvider>.')
  }
  return context
}
