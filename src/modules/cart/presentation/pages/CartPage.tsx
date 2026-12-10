import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'

import { formatMoney } from '@core/domain/money'
import { useLanguage } from '@core/infrastructure/i18n'
import { Button } from '@core/presentation/ui/buttons/Button'
import { useToast } from '@core/presentation/ui/feedback/Toast'
import { EmptyState } from '@core/presentation/ui/state/EmptyState'
import { ErrorState } from '@core/presentation/ui/state/ErrorState'
import { Skeleton } from '@core/presentation/ui/state/Skeleton'
import { cn } from '@core/presentation/utils/cn'

import { useCart } from '../cartContext'

function LineImage({ image, name }: { image: string | null; name: string }) {
  if (image) {
    return (
      <img
        src={image}
        alt=""
        className="size-20 shrink-0 rounded-xl border border-border object-cover"
      />
    )
  }
  return (
    <span
      aria-hidden
      className="grid size-20 shrink-0 place-items-center rounded-xl border border-border bg-surface-muted font-display text-2xl text-primary/60"
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  )
}

export function CartPage() {
  const { t, language } = useLanguage()
  const cart = useCart()
  const toast = useToast()
  const navigate = useNavigate()
  const [pendingKey, setPendingKey] = useState<string | null>(null)

  const money = (amount: number) => formatMoney(amount, { language })

  const changeQuantity = async (key: string, quantity: number) => {
    if (quantity < 1) return
    setPendingKey(key)
    try {
      await cart.setQuantity(key, quantity)
    } catch {
      toast.error(t('cart.errors.update'))
    } finally {
      setPendingKey(null)
    }
  }

  const remove = async (key: string) => {
    setPendingKey(key)
    try {
      await cart.removeLine(key)
      toast.success(t('cart.toast.removed'))
    } catch {
      toast.error(t('cart.errors.update'))
    } finally {
      setPendingKey(null)
    }
  }

  const clear = async () => {
    try {
      await cart.clear()
      toast.success(t('cart.toast.cleared'))
    } catch {
      toast.error(t('cart.errors.update'))
    }
  }

  const goToCheckout = () => {
    if (cart.isGuest) {
      navigate('/login?next=/checkout')
    } else {
      navigate('/checkout')
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:py-16">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          {t('cart.eyebrow')}
        </p>
        <h1 className="mt-2 font-display text-4xl text-foreground">
          {t('cart.title')}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">{t('cart.subtitle')}</p>
      </header>

      {cart.mergeNotice ? (
        <div
          role="status"
          className="mt-6 rounded-2xl border border-primary/25 bg-primary-soft/60 p-4 text-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-medium text-foreground">
                {t('cart.merge.title')}
              </p>
              <p className="mt-1 text-muted-foreground">
                {t('cart.merge.added', { count: cart.mergeNotice.added.length })}
                {cart.mergeNotice.skipped.length > 0
                  ? ` ${t('cart.merge.someSkipped')}`
                  : ''}
              </p>
              {cart.mergeNotice.skipped.length > 0 ? (
                <ul className="mt-2 space-y-1 text-danger">
                  {cart.mergeNotice.skipped.map((item) => (
                    <li key={`${item.bracelet}-${item.reason}`}>
                      {item.name || t('cart.merge.unnamed')} —{' '}
                      {t(`cart.merge.reason.${item.reason}`)}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <button
              type="button"
              onClick={cart.dismissMergeNotice}
              className="text-xs text-muted-foreground underline-offset-4 hover:underline"
            >
              {t('cart.merge.dismiss')}
            </button>
          </div>
        </div>
      ) : null}

      {cart.lastError ? (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-danger/25 bg-danger-soft px-3 py-2 text-sm text-danger"
        >
          {cart.lastError}
        </p>
      ) : null}

      {cart.isPending ? (
        <div className="mt-8 space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-4 rounded-[var(--radius-card)] border border-border bg-surface p-4"
            >
              <Skeleton className="size-20 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-1/4" />
              </div>
            </div>
          ))}
        </div>
      ) : cart.isError ? (
        <div className="mt-8">
          <ErrorState
            title={t('cart.errors.loadTitle')}
            description={t('cart.errors.loadBody')}
            onRetry={() => cart.refetch()}
          />
        </div>
      ) : !cart.cart || cart.cart.items.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            icon={<ShoppingBag aria-hidden className="size-5" />}
            title={t('cart.empty.title')}
            description={t('cart.empty.body')}
            action={
              <Link
                to="/shop"
                className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              >
                {t('cart.empty.action')}
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
          <div className="space-y-3">
            {cart.cart.issues.length > 0 ? (
              <ul
                role="alert"
                className="space-y-1 rounded-xl border border-danger/25 bg-danger-soft/60 px-3 py-2 text-xs text-danger"
              >
                {cart.cart.issues.map((issue) => (
                  <li key={`${issue.itemId}-${issue.reason}`}>
                    {t('cart.issue', { name: issue.bracelet })} —{' '}
                    {t(`cart.issueReason.${issue.reason}`)}
                  </li>
                ))}
              </ul>
            ) : null}

            {cart.cart.items.map((item) => (
              <article
                key={item.key}
                className={cn(
                  'flex flex-wrap items-center gap-4 rounded-[var(--radius-card)] border border-border bg-surface p-4',
                  !item.isAvailable && 'opacity-70',
                )}
              >
                <LineImage image={item.image} name={item.name} />

                <div className="min-w-0 flex-1">
                  <Link
                    to={`/bracelets/${item.slug}`}
                    className="font-display text-lg text-foreground hover:text-primary"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {t('cart.unitPrice', { price: money(item.price) })}
                  </p>
                  {!item.isAvailable ? (
                    <p className="mt-1 text-xs text-danger">
                      {t('cart.issueReason.out_of_stock')}
                    </p>
                  ) : item.quantity > item.stock ? (
                    <p className="mt-1 text-xs text-danger">
                      {t('cart.issueReason.quantity')}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void changeQuantity(item.key, item.quantity - 1)}
                    disabled={item.quantity <= 1 || pendingKey === item.key}
                    aria-label={t('cart.decrease')}
                    className="grid size-8 place-items-center rounded-full border border-border text-foreground transition hover:bg-surface-muted disabled:opacity-40"
                  >
                    <Minus aria-hidden className="size-3.5" />
                  </button>
                  <span className="w-7 text-center text-sm font-medium">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => void changeQuantity(item.key, item.quantity + 1)}
                    disabled={pendingKey === item.key || item.quantity >= item.stock}
                    aria-label={t('cart.increase')}
                    className="grid size-8 place-items-center rounded-full border border-border text-foreground transition hover:bg-surface-muted disabled:opacity-40"
                  >
                    <Plus aria-hidden className="size-3.5" />
                  </button>
                </div>

                <div className="ms-auto flex items-center gap-3">
                  <span className="font-display text-lg">
                    {money(item.lineTotal)}
                  </span>
                  <button
                    type="button"
                    onClick={() => void remove(item.key)}
                    disabled={pendingKey === item.key}
                    aria-label={t('cart.remove')}
                    title={t('cart.remove')}
                    className="grid size-8 place-items-center rounded-full border border-border text-muted-foreground transition hover:text-danger"
                  >
                    <Trash2 aria-hidden className="size-3.5" />
                  </button>
                </div>
              </article>
            ))}

            <button
              type="button"
              onClick={() => void clear()}
              className="text-xs text-muted-foreground underline-offset-4 hover:text-danger hover:underline"
            >
              {t('cart.clear')}
            </button>
          </div>

          <aside className="h-fit rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm">
            <h2 className="font-display text-xl text-foreground">
              {t('cart.summary.title')}
            </h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">{t('cart.summary.subtotal')}</dt>
                <dd>{money(cart.cart.subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">
                  {t('cart.summary.delivery')}
                </dt>
                <dd>
                  {cart.cart.deliveryFee === 0
                    ? t('cart.summary.freeDelivery')
                    : money(cart.cart.deliveryFee)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 border-t border-border pt-2 font-display text-lg">
                <dt>{t('cart.summary.total')}</dt>
                <dd>{money(cart.cart.total)}</dd>
              </div>
            </dl>

            {cart.isGuest ? (
              <p className="mt-4 rounded-xl bg-surface-muted px-3 py-2 text-xs text-muted-foreground">
                {t('cart.guestNotice')}
              </p>
            ) : null}

            <Button className="mt-4 w-full" size="lg" onClick={goToCheckout}>
              {cart.isGuest ? t('cart.signInToCheckout') : t('cart.checkout')}
            </Button>
            <p className="mt-3 text-center text-[11px] text-muted-foreground">
              {t('cart.codNote')}
            </p>
          </aside>
        </div>
      )}
    </div>
  )
}
