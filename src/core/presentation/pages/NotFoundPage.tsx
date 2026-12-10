import { Link } from 'react-router-dom'

import { useLanguage } from '../../infrastructure/i18n'

export function NotFoundPage() {
  const { t } = useLanguage()

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-20 text-center">
      <p className="font-display text-7xl text-primary">404</p>
      <h1 className="mt-4 font-display text-3xl text-foreground">
        {t('notFound.title')}
      </h1>
      <p className="mt-3 max-w-sm text-sm text-muted-foreground">
        {t('notFound.body')}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link
          to="/"
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
        >
          {t('notFound.home')}
        </Link>
        <Link
          to="/shop"
          className="rounded-full border border-border bg-surface px-5 py-2.5 text-sm font-medium text-foreground"
        >
          {t('notFound.shop')}
        </Link>
      </div>
    </div>
  )
}
