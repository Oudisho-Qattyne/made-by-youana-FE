import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { isApiError } from '@core/infrastructure/api'
import { useLanguage } from '@core/infrastructure/i18n'
import { useToast } from '@core/presentation/ui/feedback/Toast'
import { GenericForm } from '@core/presentation/ui/forms/GenericForm'
import type { FieldConfig } from '@core/presentation/ui/forms/GenericForm'

import { createLoginSchema } from '../../domain/schemas/authSchemas'
import type { LoginFormValues } from '../../domain/schemas/authSchemas'
import { AuthCard } from '../components/AuthCard'
import { useLogin } from '../hooks/useLogin'

export function LoginPage() {
  const { t } = useLanguage()
  const toast = useToast()
  const login = useLogin()
  const navigate = useNavigate()
  const location = useLocation()
  const [formError, setFormError] = useState<string | null>(null)

  const schema = useMemo(() => createLoginSchema(t), [t])
  const fields = useMemo<FieldConfig<LoginFormValues>[]>(
    () => [
      {
        name: 'email',
        label: t('auth.fields.email'),
        type: 'email',
        placeholder: 'you@example.com',
        autoComplete: 'email',
        required: true,
      },
      {
        name: 'password',
        label: t('auth.fields.password'),
        type: 'password',
        autoComplete: 'current-password',
        required: true,
      },
    ],
    [t],
  )

  const nextParam = new URLSearchParams(location.search).get('next')
  const from =
    (location.state as { from?: string } | null)?.from ??
    (nextParam && nextParam.startsWith('/') ? nextParam : '/account')

  const handleSubmit = async (values: LoginFormValues) => {
    setFormError(null)
    try {
      const session = await login.mutateAsync(values)
      toast.success(
        t('auth.toast.welcomeBack', {
          name: session.user.displayName || session.user.email,
        }),
      )
      navigate(from, { replace: true })
    } catch (error) {
      setFormError(
        isApiError(error) && error.isUnauthorized
          ? t('auth.errors.invalidCredentials')
          : t('auth.errors.generic'),
      )
    }
  }

  return (
    <AuthCard
      title={t('auth.login.title')}
      subtitle={t('auth.login.subtitle')}
      footer={
        <span>
          {t('auth.login.noAccount')}{' '}
          <Link
            to="/register"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            {t('auth.login.toRegister')}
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

      <GenericForm<LoginFormValues>
        schema={schema}
        fields={fields}
        defaultValues={{ email: '', password: '' }}
        onSubmit={handleSubmit}
        submitLabel={t('auth.login.submit')}
        className="[&_button[type=submit]]:w-full"
      />
    </AuthCard>
  )
}
