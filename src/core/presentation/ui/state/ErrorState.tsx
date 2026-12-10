import type { ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'

import { cn } from '../../utils/cn'
import { useLanguage } from '../../../infrastructure/i18n'
import { Button } from '../buttons/Button'

export interface ErrorStateProps {
  title?: string
  description?: string
  onRetry?: () => void
  action?: ReactNode
  className?: string
}

export function ErrorState({
  title,
  description,
  onRetry,
  action,
  className,
}: ErrorStateProps) {
  const { t } = useLanguage()

  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-2xl border border-danger/25 bg-danger-soft/50 px-6 py-10 text-center',
        className,
      )}
    >
      <div className="grid size-11 place-items-center rounded-full bg-danger/10 text-danger">
        <AlertTriangle aria-hidden className="size-5" />
      </div>
      <p className="font-display text-lg text-foreground">
        {title ?? t('common.error')}
      </p>
      {description ? (
        <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      ) : null}
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry}>
          {t('common.retry')}
        </Button>
      ) : (
        action
      )}
    </div>
  )
}
