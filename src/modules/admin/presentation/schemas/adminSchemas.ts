import { z } from 'zod'

import type { TranslationKey } from '@core/infrastructure/i18n'

export type Translate = (
  key: TranslationKey,
  values?: Record<string, string | number>,
) => string

const priceField = (t: Translate) =>
  z.coerce
    .number({ message: t('admin.errors.price') })
    .min(0.01, t('admin.errors.price'))
    .max(999999, t('admin.errors.priceMax'))

const stockField = (t: Translate) =>
  z.coerce
    .number({ message: t('admin.errors.stock') })
    .int(t('admin.errors.stock'))
    .min(0, t('admin.errors.stock'))
    .max(100000, t('admin.errors.stock'))

const nameField = (t: Translate) =>
  z
    .string()
    .trim()
    .min(1, t('admin.errors.nameRequired'))
    .max(140, t('admin.errors.nameMax'))

export function createBeadFormSchema(t: Translate) {
  return z.object({
    name: nameField(t),
    categoryIds: z.array(z.number().int().positive()),
    colorHex: z
      .string()
      .trim()
      .regex(/^#[0-9a-fA-F]{6}$/, t('admin.errors.color')),
    sizeMm: z.coerce
      .number({ message: t('admin.errors.size') })
      .min(0.1, t('admin.errors.size'))
      .max(99, t('admin.errors.size')),
    price: priceField(t),
    stock: stockField(t),
    isActive: z.boolean(),
  })
}

export function createCategoryFormSchema(t: Translate) {
  return z.object({
    nameEn: z
      .string()
      .trim()
      .min(1, t('admin.category.errors.nameEn'))
      .max(80, t('admin.errors.nameMax')),
    nameAr: z.string().trim().max(80, t('admin.errors.nameMax')),
    nameNl: z.string().trim().max(80, t('admin.errors.nameMax')),
    position: z.coerce.number().int().min(0).max(999),
    isActive: z.boolean(),
    imageFile: z.instanceof(File).nullable(),
  })
}

export type CategoryFormValues = z.infer<
  ReturnType<typeof createCategoryFormSchema>
>

export function createBraceletFormSchema(t: Translate) {
  return z.object({
    name: nameField(t),
    description: z.string().max(4000, t('admin.errors.descriptionMax')),
    price: priceField(t),
    stock: stockField(t),
    ordering: z.coerce.number().int().min(0).max(999),
    isFeatured: z.boolean(),
    isActive: z.boolean(),
  })
}

export type BeadFormValues = z.infer<ReturnType<typeof createBeadFormSchema>>
export type BraceletFormValues = z.infer<ReturnType<typeof createBraceletFormSchema>>
