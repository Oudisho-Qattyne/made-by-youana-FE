import { z } from 'zod'

import type { TranslationKey } from '@core/infrastructure/i18n'

export type Translate = (
  key: TranslationKey,
  values?: Record<string, string | number>,
) => string

export function createWindowSchema(t: Translate) {
  return z
    .object({
      startDate: z.string().min(1, t('admin.windows.errors.start')),
      endDate: z.string().min(1, t('admin.windows.errors.end')),
      capacity: z
        .string()
        .trim()
        .refine(
          (value) =>
            value === '' ||
            (/^\d+$/.test(value) && Number.parseInt(value, 10) >= 1),
          t('admin.windows.errors.capacity'),
        ),
      note: z
        .string()
        .trim()
        .max(200, t('admin.windows.errors.noteMax')),
      isActive: z.boolean(),
    })
    .refine(
      (values) => !values.startDate || !values.endDate || values.endDate >= values.startDate,
      {
        path: ['endDate'],
        message: t('admin.windows.errors.dates'),
      },
    )
}

export type WindowFormValues = z.infer<ReturnType<typeof createWindowSchema>>
