import { useLanguage } from '@core/infrastructure/i18n'
import { cn } from '@core/presentation/utils/cn'

import type { OrderStatus } from '../../domain/entities/order'

const TONES: Record<OrderStatus, string> = {
  pending: 'border-accent/30 bg-accent/10 text-accent',
  confirmed: 'border-primary/30 bg-primary-soft text-primary',
  in_production: 'border-primary/30 bg-primary-soft text-primary',
  ready: 'border-primary/30 bg-primary-soft text-primary',
  shipped: 'border-success/30 bg-success/10 text-success',
  delivered: 'border-success/30 bg-success/10 text-success',
  cancelled: 'border-danger/25 bg-danger-soft text-danger',
}

export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus
  className?: string
}) {
  const { t } = useLanguage()
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium',
        TONES[status],
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {t(`orders.status.${status}`)}
    </span>
  )
}
