const LOCALES: Record<string, string> = {
  en: 'en-IE',
  ar: 'ar',
  nl: 'nl-NL',
}

/** Medium date in the reader's language; empty input reads as an em dash. */
export function formatDate(value: string | null | undefined, language = 'en'): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat(LOCALES[language] ?? LOCALES.en, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

/** Short date and time, for order and address timestamps. */
export function formatDateTime(value: string | null | undefined, language = 'en'): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat(LOCALES[language] ?? LOCALES.en, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}
