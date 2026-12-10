import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { isApiError } from '@core/infrastructure/api'
import { useLanguage } from '@core/infrastructure/i18n'
import { useToast } from '@core/presentation/ui/feedback/Toast'
import { GenericForm } from '@core/presentation/ui/forms/GenericForm'
import type { FieldConfig } from '@core/presentation/ui/forms/GenericForm'

import { createRegisterSchema } from '../../domain/schemas/authSchemas'
import type { RegisterFormValues } from '../../domain/schemas/authSchemas'
import { AuthCard } from '../components/AuthCard'
import { useRegister } from '../hooks/useRegister'

export function RegisterPage() {
  const { t } = useLanguage()
  const toast = useToast()
  const register = useRegister()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)

  const schema = useMemo(() => createRegisterSchema(t), [t])
  const fields = useMemo<FieldConfig<RegisterFormValues>[]>(
    () => [
      {
        name: 'displayName',
        label: t('auth.fields.displayName'),
        autoComplete: 'name',
        required: true,
      },
      {
        name: 'email',
        label: t('auth.fields.email'),
        type: 'email',
        placeholder: 'you@example.com',
        autoComplete: 'email',
        required: true,
      },
      {
        name: 'phone',
        label: t('auth.fields.phone'),
        type: 'tel',
        autoComplete: 'tel',
        hint: t('auth.fields.phoneHint'),
      },
      {
        name: 'password',
        label: t('auth.fields.password'),
        type: 'password',
        autoComplete: 'new-password',
        required: true,
      },
      {
        name: 'confirmPassword',
        label: t('auth.fields.confirmPassword'),
        type: 'password',
        autoComplete: 'new-password',
        required: true,
      },
    ],
    [t],
  )

  const handleSubmit = async (values: RegisterFormValues) => {
    setFormError(null)
    try {
      const session = await register.mutateAsync({
        email: values.email,
        password: values.password,
        displayName: values.displayName,
        phone: values.phone ?? '',
      })
      toast.success(
        t('auth.toast.created', {
          name: session.user.displayName || session.user.email,
        }),
      )
      navigate('/account', { replace: true })
    } catch (error) {
      setFormError(
        isApiError(error) && error.isValidationError
          ? (Object.values(error.fieldErrors)[0]?.[0] ??
              t('auth.errors.generic'))
          : t('auth.errors.generic'),
      )
    }
  }

  return (
    <AuthCard
      title={t('auth.register.title')}
      subtitle={t('auth.register.subtitle')}
      footer={
        <span>
          {t('auth.register.haveAccount')}{' '}
          <Link
            to="/login"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            {t('auth.register.toLogin')}
          </Link>
        </span>
      }
    >
      {formError ? (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-danger/25 bg-danger-soft px-3 py-2 text-sm text-danger"
        >
          {formError}
        </p>
      ) : null}

      <GenericForm<RegisterFormValues>
        schema={schema}
        fields={fields}
        defaultValues={{
          displayName: '',
          email: '',
          phone: '',
          password: '',
          confirmPassword: '',
        }}
        onSubmit={handleSubmit}
        submitLabel={t('auth.register.submit')}
        className="[&_button[type=submit]]:w-full"
      />
    </AuthCard>
  )
}
