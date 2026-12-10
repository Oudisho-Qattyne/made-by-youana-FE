import { Check } from 'lucide-react'

import { useLanguage } from '@core/infrastructure/i18n'
import { cn } from '@core/presentation/utils/cn'

import type { OrderStatus } from '../../domain/entities/order'

const STEPS: OrderStatus[] = [
  'pending',
  'confirmed',
  'in_production',
  'ready',
  'shipped',
  'delivered',
]

export function OrderTimeline({ status }: { status: OrderStatus }) {
  const { t } = useLanguage()
  const currentIndex = STEPS.indexOf(status)
  const cancelled = status === 'cancelled'

  return (
    <ol className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {STEPS.map((step, index) => {
        const reached = !cancelled && currentIndex >= index
        const current = !cancelled && currentIndex === index
        return (
          <li
            key={step}
            className={cn(
              'relative rounded-xl border px-3 py-2.5 text-xs transition',
              current
                ? 'border-primary bg-primary-soft text-primary'
                : reached
                  ? 'border-success/30 bg-success/5 text-foreground'
                  : 'border-border bg-surface text-muted-foreground',
              cancelled && 'opacity-50',
            )}
            aria-current={current ? 'step' : undefined}
          >
            <span className="flex items-center gap-2">
              <span
                aria-hidden
                className={cn(
                  'grid size-5 shrink-0 place-items-center rounded-full border text-[10px]',
                  reached
                    ? 'border-success bg-success text-white'
                    : 'border-border bg-surface',
                )}
              >
                {reached ? <Check className="size-3" /> : index + 1}
              </span>
              {t(`orders.status.${step}`)}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
