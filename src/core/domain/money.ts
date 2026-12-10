/** Shop money formatting. One currency constant, one place to change it. */
export const DEFAULT_CURRENCY = 'EUR'

// Site settings replace the constant once they load; pages keep calling
// formatMoney without passing a currency.
let activeCurrency = DEFAULT_CURRENCY

export function setActiveCurrency(currency: string): void {
  activeCurrency = currency || DEFAULT_CURRENCY
}

const LOCALES: Record<string, string> = {
  en: 'en-IE',
  ar: 'ar',
  nl: 'nl-NL',
}

export interface MoneyOptions {
  currency?: string
  language?: string
}

/** Formats an API decimal string or number; unknown input reads as 0. */
export function formatMoney(
  amount: string | number,
  { currency = activeCurrency, language = 'en' }: MoneyOptions = {},
): string {
  const value = typeof amount === 'number' ? amount : Number.parseFloat(amount)
  const safe = Number.isFinite(value) ? value : 0
  return new Intl.NumberFormat(LOCALES[language] ?? LOCALES.en, {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
  }).format(safe)
}
