import { useMemo, useState } from 'react'
import { Gift } from 'lucide-react'
import { Link } from 'react-router-dom'

import { isApiError } from '@core/infrastructure/api'
import { useAuth } from '@core/infrastructure/auth'
import { useLanguage } from '@core/infrastructure/i18n'
import { useToast } from '@core/presentation/ui/feedback/Toast'
import { GenericForm } from '@core/presentation/ui/forms/GenericForm'
import type { FieldConfig } from '@core/presentation/ui/forms/GenericForm'
import { EmptyState } from '@core/presentation/ui/state/EmptyState'

import { createProfileSchema } from '../../domain/schemas/authSchemas'
import type { ProfileFormValues } from '../../domain/schemas/authSchemas'
import { useUpdateProfile } from '../hooks/useUpdateProfile'

export function AccountPage() {
  const { t } = useLanguage()
  const { user } = useAuth()
  const toast = useToast()
  const updateProfile = useUpdateProfile()
  const [formError, setFormError] = useState<string | null>(null)

  const schema = useMemo(() => createProfileSchema(t), [t])
  const fields = useMemo<FieldConfig<ProfileFormValues>[]>(
    () => [
      {
        name: 'displayName',
        label: t('auth.fields.displayName'),
        autoComplete: 'name',
        required: true,
      },
      {
        name: 'phone',
        label: t('auth.fields.phone'),
        type: 'tel',
        autoComplete: 'tel',
        hint: t('auth.fields.phoneHint'),
      },
    ],
    [t],
  )

  if (!user) return null

  const handleSubmit = async (values: ProfileFormValues) => {
    setFormError(null)
    try {
      await updateProfile.mutateAsync({
        displayName: values.displayName,
        phone: values.phone ?? '',
      })
      toast.success(t('auth.toast.profileSaved'))
    } catch (error) {
      setFormError(
        isApiError(error) && error.isValidationError
          ? (Object.values(error.fieldErrors)[0]?.[0] ?? t('auth.errors.generic'))
          : t('auth.errors.generic'),
      )
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
        {t('brand.name')}
      </p>
      <h1 className="mt-2 font-display text-4xl text-foreground">
        {t('auth.account.title')}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {t('auth.account.subtitle', { email: user.email })}
      </p>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="rounded-[var(--radius-card)] border border-border bg-surface p-6 shadow-sm">
          <h2 className="font-display text-xl text-foreground">
            {t('auth.account.profile')}
          </h2>
          {formError ? (
            <p
              role="alert"
              className="mt-3 rounded-xl border border-danger/25 bg-danger-soft px-3 py-2 text-sm text-danger"
            >
              {formError}
            </p>
          ) : null}
          <div className="mt-4">
            <GenericForm<ProfileFormValues>
              schema={schema}
              fields={fields}
              defaultValues={{
                displayName: user.displayName,
                phone: user.phone,
              }}
              onSubmit={handleSubmit}
              submitLabel={t('auth.account.save')}
            />
          </div>
        </section>

        <div className="space-y-4">
          <section className="rounded-[var(--radius-card)] border border-border bg-surface p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              {t('auth.account.role')}
            </p>
            <p className="mt-1 font-display text-xl text-foreground">
              {user.role === 'admin'
                ? t('auth.role.admin')
                : t('auth.role.customer')}
            </p>
            <p className="mt-1 break-all text-sm text-muted-foreground">
              {user.email}
            </p>
          </section>

          <EmptyState
            icon={<Gift aria-hidden className="size-5" />}
            title={t('auth.account.placeholderTitle')}
            description={t('auth.account.placeholderBody')}
            action={
              <Link
                to="/orders"
                className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              >
                {t('auth.account.ordersAction')}
              </Link>
            }
          />
        </div>
      </div>
    </div>
  )
}
