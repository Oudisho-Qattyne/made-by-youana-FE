import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Banknote, CheckCircle2, MapPin, Truck } from 'lucide-react'

import { formatDateTime } from '@core/domain/date'
import { formatMoney } from '@core/domain/money'
import { isApiError } from '@core/infrastructure/api'
import { useLanguage } from '@core/infrastructure/i18n'
import { EmptyState } from '@core/presentation/ui/state/EmptyState'
import { ErrorState } from '@core/presentation/ui/state/ErrorState'
import { Skeleton } from '@core/presentation/ui/state/Skeleton'

import { OrderStatusBadge } from '../components/OrderStatusBadge'
import { OrderTimeline } from '../components/OrderTimeline'
import { useOrder } from '../hooks/useOrders'

export function OrderDetailPage() {
  const { t, language } = useLanguage()
  const { number } = useParams<{ number: string }>()
  const [params] = useSearchParams()
  const justPlaced = params.get('placed') === '1'
  const order = useOrder(number)

  if (order.isPending) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-4 py-12 sm:px-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 rounded-[var(--radius-card)]" />
        <Skeleton className="h-64 rounded-[var(--radius-card)]" />
      </div>
    )
  }

  if (order.isError) {
    const missing = isApiError(order.error) && order.error.isNotFound
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        {missing ? (
          <EmptyState
            title={t('orders.detail.missingTitle')}
            description={t('orders.detail.missingBody')}
            action={
              <Link
                to="/orders"
                className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              >
                {t('orders.detail.backToHistory')}
              </Link>
            }
          />
        ) : (
          <ErrorState
            title={t('orders.errors.loadTitle')}
            description={t('orders.errors.loadBody')}
            onRetry={() => void order.refetch()}
          />
        )}
      </div>
    )
  }

  const data = order.data
  const money = (amount: number) => formatMoney(amount, { language })

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
      <Link
        to="/orders"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4 rtl:rotate-180" />
        {t('orders.detail.backToHistory')}
      </Link>

      {justPlaced ? (
        <div
          role="status"
          className="mt-5 flex items-start gap-3 rounded-[var(--radius-card)] border border-success/30 bg-success/10 p-4"
        >
          <CheckCircle2 aria-hidden className="mt-0.5 size-5 text-success" />
          <div>
            <p className="font-display text-lg text-foreground">
              {t('orders.detail.placedTitle')}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {t('orders.detail.placedBody')}
            </p>
          </div>
        </div>
      ) : null}

      <header className="mt-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-muted-foreground">{data.number}</p>
          <h1 className="mt-1 font-display text-3xl text-foreground">
            {t('orders.detail.title')}
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            {t('orders.detail.placedAt', {
              date: formatDateTime(data.createdAt, language),
            })}
          </p>
        </div>
        <OrderStatusBadge status={data.status} />
      </header>

      {data.status === 'cancelled' ? (
        <p className="mt-4 rounded-xl border border-danger/25 bg-danger-soft px-3 py-2 text-sm text-danger">
          {t('orders.detail.cancelled')}
        </p>
      ) : (
        <div className="mt-6">
          <OrderTimeline status={data.status} />
        </div>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_0.6fr]">
        <section className="rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm">
          <h2 className="font-display text-xl text-foreground">
            {t('orders.detail.items')}
          </h2>
          <ul className="mt-3 divide-y divide-border">
            {data.items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 py-2.5 text-sm"
              >
                <span>
                  {item.name}
                  <span className="ms-2 text-xs text-muted-foreground">
                    × {item.quantity}
                  </span>
                </span>
                <span>{money(item.lineTotal)}</span>
              </li>
            ))}
          </ul>

          <dl className="mt-3 space-y-1.5 border-t border-border pt-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">{t('orders.detail.subtotal')}</dt>
              <dd>{money(data.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">{t('orders.detail.delivery')}</dt>
              <dd>
                {data.deliveryFee === 0
                  ? t('orders.detail.freeDelivery')
                  : money(data.deliveryFee)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-border pt-2 font-display text-lg">
              <dt>{t('orders.detail.total')}</dt>
              <dd>{money(data.total)}</dd>
            </div>
          </dl>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-primary/20 bg-primary-soft/40 p-3 text-xs">
            <Banknote aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
            <span className="text-muted-foreground">{t('orders.detail.cod')}</span>
          </div>
        </section>

        <aside className="space-y-4">
          <section className="rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm">
            <h2 className="flex items-center gap-2 font-display text-lg text-foreground">
              <MapPin aria-hidden className="size-4 text-primary" />
              {t('orders.detail.address')}
            </h2>
            <p className="mt-2 text-sm text-foreground">{data.fullName}</p>
            <p className="text-sm text-muted-foreground">{data.phone}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {data.street}
              <br />
              {data.postalCode} {data.city}
            </p>
            {data.deliveryLatitude !== null &&
            data.deliveryLongitude !== null ? (
              <a
                href={`https://www.openstreetmap.org/?mlat=${data.deliveryLatitude}&mlon=${data.deliveryLongitude}#map=17/${data.deliveryLatitude}/${data.deliveryLongitude}`}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block text-xs font-medium text-primary underline-offset-4 hover:underline"
              >
                {t('orders.detail.openInMaps')}
              </a>
            ) : null}
          </section>

          <section className="rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm">
            <h2 className="flex items-center gap-2 font-display text-lg text-foreground">
              <Truck aria-hidden className="size-4 text-primary" />
              {t('orders.detail.deliveryTime')}
            </h2>
            {data.deliveryFrom && data.deliveryTo ? (
              <p className="mt-2 text-sm text-foreground">
                {t('orders.detail.deliveryRange', {
                  from: formatDateTime(data.deliveryFrom, language),
                  to: formatDateTime(data.deliveryTo, language),
                })}
              </p>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                {t('orders.detail.deliveryPending')}
              </p>
            )}
          </section>

          {data.notes ? (
            <section className="rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm">
              <h2 className="font-display text-lg text-foreground">
                {t('orders.detail.notes')}
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">
                {data.notes}
              </p>
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  )
}
