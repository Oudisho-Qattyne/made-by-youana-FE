import { z } from 'zod'

import type { TranslationKey } from '@core/infrastructure/i18n'

export type Translate = (
  key: TranslationKey,
  values?: Record<string, string | number>,
) => string

const optionalUrl = (t: Translate) =>
  z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^https?:\/\/\S+$/i.test(value),
      t('admin.site.errors.url'),
    )

export function createSiteFormSchema(t: Translate) {
  return z.object({
    shopName: z.string().trim().min(1, t('admin.site.errors.name')),
    tagline: z.string().trim().max(160, t('admin.site.errors.taglineMax')),
    contactEmail: z
      .string()
      .trim()
      .refine(
        (value) => value === '' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value),
        t('admin.site.errors.email'),
      ),
    contactPhone: z.string().trim().max(32, t('admin.site.errors.phoneMax')),
    instagramUrl: optionalUrl(t),
    whatsappUrl: optionalUrl(t),
    defaultLocale: z.enum(['en', 'ar', 'nl']),
    // The number input hands React Hook Form a string while typing.
    deliveryFee: z.coerce
      .number({ message: t('admin.site.errors.fee') })
      .min(0, t('admin.site.errors.fee'))
      .max(9999, t('admin.site.errors.fee')),
    currency: z
      .string()
      .trim()
      .regex(/^[A-Za-z]{3}$/, t('admin.site.errors.currency')),
    designerBasePrice: z.coerce
      .number({ message: t('admin.site.errors.fee') })
      .min(0, t('admin.site.errors.fee'))
      .max(9999, t('admin.site.errors.fee')),
    designerMinBeads: z.coerce
      .number({ message: t('admin.site.errors.beadRange') })
      .int()
      .min(1, t('admin.site.errors.beadRange'))
      .max(60, t('admin.site.errors.beadRange')),
    designerMaxBeads: z.coerce
      .number({ message: t('admin.site.errors.beadRange') })
      .int()
      .min(1, t('admin.site.errors.beadRange'))
      .max(120, t('admin.site.errors.beadRange')),
    announcement: z.string().trim().max(200, t('admin.site.errors.announcementMax')),
    isMaintenance: z.boolean(),
    compressMedia: z.boolean(),
    imageMaxWidth: z.coerce
      .number({ message: t('admin.site.errors.mediaRange') })
      .min(400, t('admin.site.errors.mediaRange'))
      .max(4000, t('admin.site.errors.mediaRange')),
    imageQuality: z.coerce
      .number({ message: t('admin.site.errors.mediaRange') })
      .min(40, t('admin.site.errors.mediaRange'))
      .max(95, t('admin.site.errors.mediaRange')),
    videoMaxHeight: z.coerce
      .number()
      .refine(
        (value) => [360, 480, 720, 1080].includes(value),
        t('admin.site.errors.mediaRange'),
      ),
    videoBitrateKbps: z.coerce
      .number({ message: t('admin.site.errors.mediaRange') })
      .min(500, t('admin.site.errors.mediaRange'))
      .max(8000, t('admin.site.errors.mediaRange')),
    logoFile: z.instanceof(File).nullable(),
    splashFile: z.instanceof(File).nullable(),
  })
}

export type SiteFormValues = z.infer<ReturnType<typeof createSiteFormSchema>>
