export type AdminSiteLocale = 'en' | 'ar' | 'nl'

export interface AdminSiteSettings {
  shopName: string
  tagline: string
  logo: string | null
  splashVideo: string | null
  contactEmail: string
  contactPhone: string
  instagramUrl: string
  whatsappUrl: string
  defaultLocale: AdminSiteLocale
  deliveryFee: number
  currency: string
  announcement: string
  isMaintenance: boolean
}

export interface AdminSiteInput {
  shopName: string
  tagline: string
  contactEmail: string
  contactPhone: string
  instagramUrl: string
  whatsappUrl: string
  defaultLocale: AdminSiteLocale
  deliveryFee: string
  currency: string
  announcement: string
  isMaintenance: boolean
  logoFile: File | null
  splashFile: File | null
}
