export type SiteLocale = 'en' | 'ar' | 'nl'

export interface SiteSettings {
  shopName: string
  tagline: string
  logo: string | null
  splashVideo: string | null
  contactEmail: string
  contactPhone: string
  instagramUrl: string
  whatsappUrl: string
  defaultLocale: SiteLocale
  deliveryFee: number
  currency: string
  announcement: string
  isMaintenance: boolean
}

/** Used until the API answers, so the shell never renders empty branding. */
export const FALLBACK_SITE_SETTINGS: SiteSettings = {
  shopName: 'made by youana',
  tagline: 'Handmade bracelets, one bead at a time',
  logo: null,
  splashVideo: null,
  contactEmail: '',
  contactPhone: '',
  instagramUrl: '',
  whatsappUrl: '',
  defaultLocale: 'en',
  deliveryFee: 0,
  currency: 'EUR',
  announcement: '',
  isMaintenance: false,
}
