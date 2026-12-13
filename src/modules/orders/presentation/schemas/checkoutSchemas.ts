import { z } from 'zod'

import type { TranslationKey } from '@core/infrastructure/i18n'

export type Translate = (
  key: TranslationKey,
  values?: Record<string, string | number>,
) => string

export function createAddressSchema(t: Translate) {
  return z.object({
    label: z.string().trim().max(60, t('checkout.errors.labelMax')),
    fullName: z
      .string()
      .trim()
      .min(1, t('checkout.errors.fullName'))
      .max(120, t('checkout.errors.fullNameMax')),
    phone: z.string().trim().min(5, t('checkout.errors.phone')).max(32),
    street: z.string().trim().min(1, t('checkout.errors.street')).max(200),
    city: z.string().trim().min(1, t('checkout.errors.city')).max(120),
    postalCode: z.string().trim().min(1, t('checkout.errors.postalCode')).max(24),
    latitude: z.number().min(-90).max(90).nullable(),
    longitude: z.number().min(-180).max(180).nullable(),
    notes: z.string().trim().max(300, t('checkout.errors.notesMax')),
    isDefault: z.boolean(),
  })
}

export type AddressFormValues = z.infer<ReturnType<typeof createAddressSchema>>
