import type { ReactNode } from 'react'

import { cn } from '../../utils/cn'

export interface EmptyStateProps {
  title: string
  description?: string
  icon?: ReactNode
  action?: ReactNode
  className?: string
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-surface/60 px-6 py-12 text-center',
        className,
      )}
    >
      {icon ? (
        <div className="grid size-11 place-items-center rounded-full bg-surface-muted text-muted-foreground">
          {icon}
        </div>
      ) : null}
      <p className="font-display text-lg text-foreground">{title}</p>
      {description ? (
        <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      ) : null}
      {action}
    </div>
  )
}
