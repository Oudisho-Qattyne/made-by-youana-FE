import type { ApiClient } from '../api'

import type { SiteLocale, SiteSettings } from './types'

interface ApiSiteSettings {
  shop_name: string
  tagline: string
  logo: string | null
  splash_video: string | null
  contact_email: string
  contact_phone: string
  instagram_url: string
  whatsapp_url: string
  default_locale: SiteLocale
  delivery_fee: string
  currency: string
  announcement: string
  is_maintenance: boolean
}

export function mapSiteSettings(api: ApiSiteSettings): SiteSettings {
  return {
    shopName: api.shop_name,
    tagline: api.tagline,
    logo: api.logo,
    splashVideo: api.splash_video,
    contactEmail: api.contact_email,
    contactPhone: api.contact_phone,
    instagramUrl: api.instagram_url,
    whatsappUrl: api.whatsapp_url,
    defaultLocale: api.default_locale,
    deliveryFee: Number.parseFloat(api.delivery_fee) || 0,
    currency: api.currency,
    announcement: api.announcement,
    isMaintenance: api.is_maintenance,
  }
}

export async function fetchSiteSettings(api: ApiClient): Promise<SiteSettings> {
  return mapSiteSettings(await api.get<ApiSiteSettings>('/site/'))
}
