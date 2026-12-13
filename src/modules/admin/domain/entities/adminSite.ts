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
  designerBasePrice: number
  designerMinBeads: number
  designerMaxBeads: number
  announcement: string
  isMaintenance: boolean
  compressMedia: boolean
  imageMaxWidth: number
  imageQuality: number
  videoMaxHeight: number
  videoBitrateKbps: number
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
  designerBasePrice: string
  designerMinBeads: number
  designerMaxBeads: number
  announcement: string
  isMaintenance: boolean
  compressMedia: boolean
  imageMaxWidth: number
  imageQuality: number
  videoMaxHeight: number
  videoBitrateKbps: number
  logoFile: File | null
  splashFile: File | null
}
