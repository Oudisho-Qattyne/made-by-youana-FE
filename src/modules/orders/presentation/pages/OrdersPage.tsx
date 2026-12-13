import { Link } from 'react-router-dom'
import { Package } from 'lucide-react'

import { formatDate, formatDateTime } from '@core/domain/date'
import { formatMoney } from '@core/domain/money'
import { useLanguage } from '@core/infrastructure/i18n'
import { EmptyState } from '@core/presentation/ui/state/EmptyState'
import { ErrorState } from '@core/presentation/ui/state/ErrorState'
import { Skeleton } from '@core/presentation/ui/state/Skeleton'

import { OrderStatusBadge } from '../components/OrderStatusBadge'
import { useOrders } from '../hooks/useOrders'

export function OrdersPage() {
  const { t, language } = useLanguage()
  const orders = useOrders()

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          {t('orders.eyebrow')}
        </p>
        <h1 className="mt-2 font-display text-4xl text-foreground">
          {t('orders.title')}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{t('orders.subtitle')}</p>
      </header>

      <div className="mt-8">
        {orders.isPending ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-28 rounded-[var(--radius-card)]" />
            ))}
          </div>
        ) : orders.isError ? (
          <ErrorState
            title={t('orders.errors.loadTitle')}
            description={t('orders.errors.loadBody')}
            onRetry={() => void orders.refetch()}
          />
        ) : orders.data.length === 0 ? (
          <EmptyState
            icon={<Package aria-hidden className="size-5" />}
            title={t('orders.empty.title')}
            description={t('orders.empty.body')}
            action={
              <Link
                to="/shop"
                className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              >
                {t('orders.empty.action')}
              </Link>
            }
          />
        ) : (
          <ul className="space-y-3">
            {orders.data.map((order) => (
              <li key={order.number}>
                <Link
                  to={`/orders/${order.number}`}
                  className="block rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm transition hover:border-primary/35 hover:shadow-md"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs text-muted-foreground">
                        {order.number}
                      </p>
                      <p className="mt-1 font-display text-lg text-foreground">
                        {order.itemNames.join(', ') || t('orders.itemsFallback')}
                      </p>
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span>
                      {formatDate(order.createdAt, language)} ·{' '}
                      {t('orders.itemCount', { count: order.itemCount })}
                    </span>
                    <span className="font-display text-base text-foreground">
                      {formatMoney(order.total, { language })}
                    </span>
                  </div>
                  <p className="mt-2 border-t border-border/60 pt-2 text-xs text-muted-foreground">
                    {order.deliveryFrom && order.deliveryTo
                      ? t('orders.deliveryRange', {
                          from: formatDateTime(order.deliveryFrom, language),
                          to: formatDateTime(order.deliveryTo, language),
                        })
                      : t('orders.deliveryPending')}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
