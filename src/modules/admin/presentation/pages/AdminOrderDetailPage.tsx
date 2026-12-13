import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Banknote, MapPin, PackageCheck, Truck } from 'lucide-react'

import { formatDateTime } from '@core/domain/date'
import { formatMoney } from '@core/domain/money'
import { isApiError } from '@core/infrastructure/api'
import { useLanguage } from '@core/infrastructure/i18n'
import { Button } from '@core/presentation/ui/buttons/Button'
import { Dialog } from '@core/presentation/ui/feedback/Dialog'
import { useToast } from '@core/presentation/ui/feedback/Toast'
import { EmptyState } from '@core/presentation/ui/state/EmptyState'
import { ErrorState } from '@core/presentation/ui/state/ErrorState'
import { Skeleton } from '@core/presentation/ui/state/Skeleton'

import type { AdminOrderStatus } from '../../domain/entities/adminOrders'
import { OrderStatusPill } from '../components/OrderStatusPill'
import {
  useAdminOrder,
  useChangeOrderStatus,
  useSetOrderDelivery,
} from '../hooks/useAdminOrders'

function toInputValue(iso: string | null): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (part: number) => String(part).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function toIso(value: string): string | null {
  return value ? new Date(value).toISOString() : null
}

function DeliveryCard({
  number,
  from,
  to,
}: {
  number: string
  from: string | null
  to: string | null
}) {
  const { t } = useLanguage()
  const toast = useToast()
  const setDelivery = useSetOrderDelivery()
  const [start, setStart] = useState(toInputValue(from))
  const [end, setEnd] = useState(toInputValue(to))
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setStart(toInputValue(from))
    setEnd(toInputValue(to))
  }, [from, to])

  const save = async (clear = false) => {
    setError(null)
    try {
      await setDelivery.mutateAsync({
        number,
        input: clear
          ? { deliveryFrom: null, deliveryTo: null }
          : { deliveryFrom: toIso(start), deliveryTo: toIso(end) },
      })
      toast.success(t('admin.orders.delivery.saved'))
    } catch (saveError) {
      setError(
        isApiError(saveError) && saveError.isValidationError
          ? (Object.values(saveError.fieldErrors)[0]?.[0] ??
            t('admin.orders.delivery.error'))
          : t('admin.orders.delivery.error'),
      )
    }
  }

  return (
    <section className="rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm">
      <h3 className="flex items-center gap-2 font-display text-lg text-foreground">
        <Truck aria-hidden className="size-4 text-primary" />
        {t('admin.orders.delivery.title')}
      </h3>
      <p className="mt-0.5 text-xs text-muted-foreground">
        {t('admin.orders.delivery.help')}
      </p>

      <div className="mt-3 space-y-2">
        <label className="block text-xs font-medium text-foreground">
          {t('admin.orders.delivery.from')}
          <input
            type="datetime-local"
            value={start}
            onChange={(event) => setStart(event.target.value)}
            className="mt-1 h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/15"
          />
        </label>
        <label className="block text-xs font-medium text-foreground">
          {t('admin.orders.delivery.to')}
          <input
            type="datetime-local"
            value={end}
            onChange={(event) => setEnd(event.target.value)}
            className="mt-1 h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/15"
          />
        </label>
      </div>

      {error ? <p className="mt-2 text-xs text-danger">{error}</p> : null}

      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          size="sm"
          loading={setDelivery.isPending}
          disabled={!start || !end}
          onClick={() => void save(false)}
        >
          {t('admin.orders.delivery.save')}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={setDelivery.isPending || (!from && !to)}
          onClick={() => void save(true)}
        >
          {t('admin.orders.delivery.clear')}
        </Button>
      </div>
    </section>
  )
}

export function AdminOrderDetailPage() {
  const { t, language } = useLanguage()
  const { number } = useParams<{ number: string }>()
  const toast = useToast()
  const order = useAdminOrder(number)
  const change = useChangeOrderStatus()
  const [target, setTarget] = useState<AdminOrderStatus | null>(null)
  const [error, setError] = useState<string | null>(null)

  if (order.isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-96 rounded-[var(--radius-card)]" />
      </div>
    )
  }

  if (order.isError) {
    const missing = isApiError(order.error) && order.error.isNotFound
    return missing ? (
      <EmptyState
        title={t('admin.orders.detail.missingTitle')}
        description={t('admin.orders.detail.missingBody')}
        action={
          <Link
            to="/admin/orders"
            className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            {t('admin.orders.detail.back')}
          </Link>
        }
      />
    ) : (
      <ErrorState
        title={t('orders.errors.loadTitle')}
        description={t('orders.errors.loadBody')}
        onRetry={() => void order.refetch()}
      />
    )
  }

  const data = order.data
  const money = (amount: number) => formatMoney(amount, { language })

  const confirmMove = async () => {
    if (!target) return
    setError(null)
    try {
      await change.mutateAsync({ number: data.number, status: target })
      toast.success(
        t('admin.orders.toast.moved', {
          status: t(`orders.status.${target}`),
        }),
      )
      setTarget(null)
    } catch (moveError) {
      setError(
        isApiError(moveError) && moveError.isValidationError
          ? t('admin.orders.errors.move')
          : t('admin.orders.errors.generic'),
      )
    }
  }

  return (
    <div>
      <Link
        to="/admin/orders"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4 rtl:rotate-180" />
        {t('admin.orders.detail.back')}
      </Link>

      <header className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-muted-foreground">{data.number}</p>
          <h2 className="mt-1 font-display text-3xl text-foreground">
            {t('admin.orders.detail.title')}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {formatDateTime(data.createdAt, language)}
          </p>
        </div>
        <OrderStatusPill status={data.status} />
      </header>

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-danger/25 bg-danger-soft px-3 py-2 text-sm text-danger"
        >
          {error}
        </p>
      ) : null}

      {data.allowedTransitions.length > 0 ? (
        <section className="mt-5 rounded-[var(--radius-card)] border border-border bg-surface p-4 shadow-sm">
          <h3 className="font-display text-lg text-foreground">
            {t('admin.orders.transitions.title')}
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t('admin.orders.transitions.help')}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {data.allowedTransitions.map((status) => (
              <Button
                key={status}
                size="sm"
                variant={status === 'cancelled' ? 'danger' : 'primary'}
                onClick={() => {
                  setError(null)
                  setTarget(status)
                }}
              >
                {t('admin.orders.transitions.move', {
                  status: t(`orders.status.${status}`),
                })}
              </Button>
            ))}
          </div>
        </section>
      ) : null}

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.4fr_0.6fr]">
        <section className="rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm">
          <h3 className="font-display text-xl text-foreground">
            {t('admin.orders.detail.items')}
          </h3>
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

          {data.design ? (
            <div className="mt-3 rounded-xl border border-primary/25 bg-primary-soft/40 px-3 py-2 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                {t('admin.orders.detail.design')}
              </p>
              <p className="mt-1 font-medium text-foreground">{data.design.name}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {data.design.beadNames.join(' · ')}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t('admin.orders.detail.designHelp')}
              </p>
            </div>
          ) : null}

          <dl className="mt-3 space-y-1.5 border-t border-border pt-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">
                {t('admin.orders.detail.subtotal')}
              </dt>
              <dd>{money(data.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">
                {t('admin.orders.detail.delivery')}
              </dt>
              <dd>{money(data.deliveryFee)}</dd>
            </div>
            <div className="flex justify-between border-t border-border pt-2 font-display text-lg">
              <dt>{t('admin.orders.detail.total')}</dt>
              <dd>{money(data.total)}</dd>
            </div>
          </dl>

          <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <PackageCheck aria-hidden className="size-4 text-primary" />
            {data.stockCommitted
              ? t('admin.orders.detail.stockTaken')
              : t('admin.orders.detail.stockNotTaken')}
          </p>

          {data.notes ? (
            <div className="mt-4 rounded-xl bg-surface-muted px-3 py-2 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t('admin.orders.detail.notes')}
              </p>
              <p className="mt-1 whitespace-pre-line text-foreground">{data.notes}</p>
            </div>
          ) : null}
        </section>

        <aside className="space-y-4">
          <section className="rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm">
            <h3 className="flex items-center gap-2 font-display text-lg text-foreground">
              <Banknote aria-hidden className="size-4 text-primary" />
              {t('admin.orders.detail.customer')}
            </h3>
            <p className="mt-2 text-sm text-foreground">
              {data.customer.displayName || data.customer.email}
            </p>
            <p className="text-xs text-muted-foreground">{data.customer.email}</p>
            <p className="mt-2 text-sm text-muted-foreground">{data.phone}</p>
          </section>

          <section className="rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm">
            <h3 className="flex items-center gap-2 font-display text-lg text-foreground">
              <MapPin aria-hidden className="size-4 text-primary" />
              {t('admin.orders.detail.address')}
            </h3>
            <p className="mt-2 text-sm text-foreground">{data.fullName}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {data.street}
              <br />
              {data.postalCode} {data.city}
            </p>
          </section>

          <DeliveryCard
            number={data.number}
            from={data.deliveryFrom}
            to={data.deliveryTo}
          />

          <section className="rounded-[var(--radius-card)] border border-border bg-surface p-5 text-xs text-muted-foreground shadow-sm">
            {t('admin.orders.detail.payment')}
          </section>
        </aside>
      </div>

      <Dialog
        open={target !== null}
        onClose={() => setTarget(null)}
        title={t('admin.orders.transitions.confirmTitle', {
          status: target ? t(`orders.status.${target}`) : '',
        })}
        footer={
          <>
            <Button variant="ghost" onClick={() => setTarget(null)}>
              {t('common.cancel')}
            </Button>
            <Button
              variant={target === 'cancelled' ? 'danger' : 'primary'}
              loading={change.isPending}
              onClick={() => void confirmMove()}
            >
              {t('admin.orders.transitions.action')}
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">
          {t('admin.orders.transitions.confirmBody', {
            number: data.number,
            status: target ? t(`orders.status.${target}`) : '',
          })}
        </p>
      </Dialog>
    </div>
  )
}
