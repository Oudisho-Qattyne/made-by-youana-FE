import { z } from 'zod'

import type { TranslationKey } from '@core/infrastructure/i18n'

export type Translate = (
  key: TranslationKey,
  values?: Record<string, string | number>,
) => string

const emailField = (t: Translate) =>
  z
    .string()
    .trim()
    .min(1, t('auth.errors.emailRequired'))
    .email(t('auth.errors.emailInvalid'))

const phoneField = (t: Translate) =>
  z.string().trim().max(32, t('auth.errors.phoneMax'))

export function createLoginSchema(t: Translate) {
  return z.object({
    email: emailField(t),
    password: z.string().min(1, t('auth.errors.passwordRequired')),
  })
}

export function createRegisterSchema(t: Translate) {
  return z
    .object({
      displayName: z
        .string()
        .trim()
        .min(1, t('auth.errors.displayNameRequired'))
        .max(80, t('auth.errors.displayNameMax')),
      email: emailField(t),
      phone: phoneField(t).optional().or(z.literal('')),
      password: z.string().min(8, t('auth.errors.passwordMin')),
      confirmPassword: z.string().min(1, t('auth.errors.confirmRequired')),
    })
    .refine((values) => values.password === values.confirmPassword, {
      path: ['confirmPassword'],
      message: t('auth.errors.passwordMismatch'),
    })
}

export function createProfileSchema(t: Translate) {
  return z.object({
    displayName: z
      .string()
      .trim()
      .min(1, t('auth.errors.displayNameRequired'))
      .max(80, t('auth.errors.displayNameMax')),
    phone: phoneField(t).optional().or(z.literal('')),
  })
}

export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>
export type RegisterFormValues = z.infer<ReturnType<typeof createRegisterSchema>>
export type ProfileFormValues = z.infer<ReturnType<typeof createProfileSchema>>
