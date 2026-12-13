import type { ApiClient } from '@core/infrastructure/api'

import type {
  AdminSiteInput,
  AdminSiteLocale,
  AdminSiteSettings,
} from '../../domain/entities/adminSite'
import type { AdminSiteRepository } from '../../domain/repositories/AdminSiteRepository'

interface ApiSite {
  shop_name: string
  tagline: string
  logo: string | null
  splash_video: string | null
  contact_email: string
  contact_phone: string
  instagram_url: string
  whatsapp_url: string
  default_locale: AdminSiteLocale
  delivery_fee: string
  currency: string
  designer_base_price: string
  designer_min_beads: number
  designer_max_beads: number
  announcement: string
  is_maintenance: boolean
  compress_media: boolean
  image_max_width: number
  image_quality: number
  video_max_height: number
  video_bitrate_kbps: number
}

function mapSite(api: ApiSite): AdminSiteSettings {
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
    designerBasePrice: Number.parseFloat(api.designer_base_price) || 0,
    designerMinBeads: api.designer_min_beads ?? 8,
    designerMaxBeads: api.designer_max_beads ?? 24,
    announcement: api.announcement,
    isMaintenance: api.is_maintenance,
    compressMedia: api.compress_media ?? true,
    imageMaxWidth: api.image_max_width ?? 1600,
    imageQuality: api.image_quality ?? 80,
    videoMaxHeight: api.video_max_height ?? 720,
    videoBitrateKbps: api.video_bitrate_kbps ?? 2000,
  }
}

function toForm(input: AdminSiteInput): FormData {
  const form = new FormData()
  form.append('shop_name', input.shopName)
  form.append('tagline', input.tagline)
  form.append('contact_email', input.contactEmail)
  form.append('contact_phone', input.contactPhone)
  form.append('instagram_url', input.instagramUrl)
  form.append('whatsapp_url', input.whatsappUrl)
  form.append('default_locale', input.defaultLocale)
  form.append('delivery_fee', input.deliveryFee)
  form.append('currency', input.currency.toUpperCase())
  form.append('designer_base_price', input.designerBasePrice)
  form.append('designer_min_beads', String(input.designerMinBeads))
  form.append('designer_max_beads', String(input.designerMaxBeads))
  form.append('announcement', input.announcement)
  form.append('is_maintenance', input.isMaintenance ? 'true' : 'false')
  form.append('compress_media', input.compressMedia ? 'true' : 'false')
  form.append('image_max_width', String(input.imageMaxWidth))
  form.append('image_quality', String(input.imageQuality))
  form.append('video_max_height', String(input.videoMaxHeight))
  form.append('video_bitrate_kbps', String(input.videoBitrateKbps))
  if (input.logoFile) form.append('logo', input.logoFile)
  if (input.splashFile) form.append('splash_video', input.splashFile)
  return form
}

export function createAdminSiteRepository(api: ApiClient): AdminSiteRepository {
  return {
    async get() {
      return mapSite(await api.get<ApiSite>('/site/'))
    },
    async update(input) {
      return mapSite(await api.patch<ApiSite>('/site/', toForm(input)))
    },
  }
}
