import type { en } from './dictionaries/en'

export type Language = 'ar' | 'en' | 'nl'
export type Direction = 'ltr' | 'rtl'
export type TranslationKey = keyof typeof en
export type TranslateValues = Record<string, string | number>

export interface LanguageOption {
  value: Language
  /** The language's own name — never translated. */
  label: string
  dir: Direction
}
