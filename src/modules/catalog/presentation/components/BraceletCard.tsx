import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

import { useLanguage } from '@core/infrastructure/i18n'
import { cn } from '@core/presentation/utils/cn'

import type { BraceletSummary } from '../../domain/entities/bracelet'
import { BraceletArtwork } from './BraceletArtwork'
import { PriceTag } from './PriceTag'
import { StockBadge } from './StockBadge'

export function BraceletCard({ bracelet }: { bracelet: BraceletSummary }) {
  const { t } = useLanguage()

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md">
      <Link
        to={`/bracelets/${bracelet.slug}`}
        className="absolute inset-0 z-10"
        aria-label={bracelet.name}
      >
        <span className="sr-only">{t('catalog.card.open', { name: bracelet.name })}</span>
      </Link>

      <div className="relative overflow-hidden">
        {bracelet.coverImage ? (
          <img
            src={bracelet.coverImage}
            alt=""
            loading="lazy"
            className="aspect-square w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <BraceletArtwork className="rounded-none" />
        )}

        {bracelet.isFeatured ? (
          <span className="absolute start-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-primary shadow-sm backdrop-blur">
            {t('catalog.featured.badge')}
          </span>
        ) : null}

        {bracelet.stock <= 0 ? (
          <span className="absolute inset-x-0 bottom-0 bg-foreground/70 py-1.5 text-center text-[11px] font-medium uppercase tracking-[0.14em] text-background">
            {t('catalog.stock.out')}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg leading-tight text-foreground">
            {bracelet.name}
          </h3>
          <ArrowUpRight
            aria-hidden
            className="mt-1 size-4 shrink-0 text-muted-foreground transition group-hover:text-primary"
          />
        </div>

        <p className="text-xs text-muted-foreground">
          {t('catalog.card.beads', { count: bracelet.beadCount })}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <PriceTag amount={bracelet.price} />
          <StockBadge stock={bracelet.stock} className={cn('shrink-0')} />
        </div>
      </div>
    </article>
  )
}
