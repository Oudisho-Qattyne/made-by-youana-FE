import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'

import { isApiError } from '@core/infrastructure/api'
import { useLanguage } from '@core/infrastructure/i18n'
import { EmptyState } from '@core/presentation/ui/state/EmptyState'
import { ErrorState } from '@core/presentation/ui/state/ErrorState'
import { Skeleton } from '@core/presentation/ui/state/Skeleton'
import { cn } from '@core/presentation/utils/cn'

import type { BeadType } from '../../domain/entities/bead'
import { PriceTag } from '../components/PriceTag'
import { StockBadge } from '../components/StockBadge'
import { useBeads } from '../hooks/useCatalog'

const BEAD_TYPES: BeadType[] = ['round', 'faceted', 'oval', 'cube', 'star', 'heart']

export function BeadsPage() {
  const { t } = useLanguage()
  const beads = useBeads()
  const [filter, setFilter] = useState<BeadType | 'all'>('all')

  const visible = (beads.data ?? []).filter(
    (bead) => filter === 'all' || bead.beadType === filter,
  )

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          {t('catalog.palette.eyebrow')}
        </p>
        <h1 className="mt-2 font-display text-4xl text-foreground">
          {t('catalog.palette.title')}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {t('catalog.palette.subtitle')}
        </p>
      </header>

      <div className="mt-6 flex flex-wrap gap-2">
        {(['all', ...BEAD_TYPES] as const).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setFilter(type)}
            className={cn(
              'rounded-full border px-3 py-1.5 text-xs font-medium transition',
              filter === type
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-surface text-muted-foreground hover:text-foreground',
            )}
          >
            {type === 'all' ? t('catalog.type.all') : t(`catalog.type.${type}`)}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {beads.isPending ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center gap-4 rounded-[var(--radius-card)] border border-border bg-surface p-4"
              >
                <Skeleton className="size-14 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : beads.isError ? (
          <ErrorState
            title={t('catalog.error.title')}
            description={
              isApiError(beads.error) && beads.error.isNotFound
                ? t('catalog.error.missing')
                : t('catalog.error.body')
            }
            onRetry={() => void beads.refetch()}
          />
        ) : visible.length === 0 ? (
          <EmptyState
            title={t('catalog.beads.empty.title')}
            description={t('catalog.beads.empty.body')}
          />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((bead) => (
              <li
                key={bead.id}
                className="flex items-start gap-4 rounded-[var(--radius-card)] border border-border bg-surface p-4 shadow-sm"
              >
                {bead.image ? (
                  <img
                    src={bead.image}
                    alt=""
                    loading="lazy"
                    className="size-16 shrink-0 rounded-full border border-border object-cover"
                  />
                ) : (
                  <span
                    aria-hidden
                    className="grid size-16 shrink-0 place-items-center rounded-full shadow-inner ring-1 ring-black/10 dark:ring-white/15"
                    style={{
                      backgroundColor: bead.colorHex,
                      backgroundImage:
                        'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.45), transparent 55%)',
                    }}
                  />
                )}

                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-display text-base text-foreground">
                    {bead.name}
                  </h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {t(`catalog.type.${bead.beadType}`)} · {bead.sizeMm} mm ·{' '}
                    <span className="font-mono">{bead.colorHex}</span>
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <PriceTag amount={bead.price} className="text-base" />
                    <StockBadge stock={bead.stock} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-10 rounded-[var(--radius-card)] border border-dashed border-border bg-surface-muted/40 p-5 text-sm text-muted-foreground">
        <p className="flex items-start gap-2">
          <ShoppingBag aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
          {t('catalog.palette.designerNote')}{' '}
          <Link to="/shop" className="font-medium text-primary underline-offset-4 hover:underline">
            {t('catalog.palette.toShop')}
          </Link>
        </p>
      </div>
    </div>
  )
}
