import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ShoppingBag } from 'lucide-react'

import { isApiError } from '@core/infrastructure/api'
import { requestAddToCart } from '@core/infrastructure/cart-events'
import { useLanguage } from '@core/infrastructure/i18n'
import { Button } from '@core/presentation/ui/buttons/Button'
import { EmptyState } from '@core/presentation/ui/state/EmptyState'
import { ErrorState } from '@core/presentation/ui/state/ErrorState'
import { Skeleton } from '@core/presentation/ui/state/Skeleton'
import { cn } from '@core/presentation/utils/cn'

import { categoryName } from '../../domain/entities/bead'
import { BraceletArtwork } from '../components/BraceletArtwork'
import { PriceTag } from '../components/PriceTag'
import { StockBadge } from '../components/StockBadge'
import { useBracelet } from '../hooks/useCatalog'

function DetailSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
      <Skeleton className="aspect-square w-full rounded-[var(--radius-card)]" />
      <div className="space-y-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-12 w-48 rounded-full" />
      </div>
    </div>
  )
}

export function BraceletDetailPage() {
  const { t, language } = useLanguage()
  const { slug } = useParams<{ slug: string }>()
  const bracelet = useBracelet(slug)
  const [activeImage, setActiveImage] = useState(0)

  const backLink = (
    <Link
      to="/shop"
      className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
    >
      <ArrowLeft aria-hidden className="size-4 rtl:rotate-180" />
      {t('catalog.detail.back')}
    </Link>
  )

  if (bracelet.isPending) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        {backLink}
        <div className="mt-8">
          <DetailSkeleton />
        </div>
      </div>
    )
  }

  if (bracelet.isError) {
    const missing = isApiError(bracelet.error) && bracelet.error.isNotFound
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        {missing ? (
          <EmptyState
            title={t('catalog.detail.missing.title')}
            description={t('catalog.detail.missing.body')}
            action={
              <Link
                to="/shop"
                className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              >
                {t('catalog.detail.fromShop')}
              </Link>
            }
          />
        ) : (
          <ErrorState
            title={t('catalog.error.title')}
            description={t('catalog.error.body')}
            onRetry={() => void bracelet.refetch()}
          />
        )}
      </div>
    )
  }

  const piece = bracelet.data
  const images = piece.images
  const mainImage = images[activeImage]?.image ?? piece.coverImage
  const colors = piece.composition.map((entry) => entry.bead.colorHex)

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-16">
      {backLink}

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <div className="overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface-muted">
            {mainImage ? (
              <img
                src={mainImage}
                alt={t('catalog.detail.imageAlt', { name: piece.name })}
                className="aspect-square w-full object-cover"
              />
            ) : (
              <BraceletArtwork colors={colors} className="rounded-none" />
            )}
          </div>

          {images.length > 1 ? (
            <ul className="mt-3 flex gap-2" aria-label={t('catalog.detail.gallery')}>
              {images.map((image, index) => (
                <li key={image.id}>
                  <button
                    type="button"
                    onClick={() => setActiveImage(index)}
                    aria-label={t('catalog.detail.thumbnail', { index: index + 1 })}
                    aria-pressed={index === activeImage}
                    className={cn(
                      'size-16 overflow-hidden rounded-xl border-2 transition',
                      index === activeImage
                        ? 'border-primary'
                        : 'border-transparent opacity-70 hover:opacity-100',
                    )}
                  >
                    <img
                      src={image.image}
                      alt=""
                      className="size-full object-cover"
                    />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="animate-fade">
          <div className="flex flex-wrap items-center gap-2">
            {piece.isFeatured ? (
              <span className="rounded-full border border-primary/25 bg-primary-soft px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">
                {t('catalog.featured.badge')}
              </span>
            ) : null}
            <StockBadge stock={piece.stock} />
          </div>

          <h1 className="mt-4 font-display text-4xl leading-tight text-foreground">
            {piece.name}
          </h1>

          <PriceTag amount={piece.price} className="mt-3 block text-3xl" />

          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
            {piece.description || t('catalog.detail.noDescription')}
          </p>

          <div className="mt-6 rounded-[var(--radius-card)] border border-border bg-surface p-5">
            <h2 className="font-display text-lg text-foreground">
              {t('catalog.detail.composition.title')}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {t('catalog.detail.composition.help')}
            </p>

            {piece.composition.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">
                {t('catalog.detail.composition.empty')}
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {piece.composition.map((entry) => (
                  <li key={entry.id} className="flex items-center gap-3">
                    <span
                      aria-hidden
                      className="size-6 shrink-0 rounded-full shadow-inner ring-1 ring-black/10 dark:ring-white/15"
                      style={{
                        backgroundColor: entry.bead.colorHex,
                        backgroundImage:
                          'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.45), transparent 55%)',
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-foreground">
                        {entry.bead.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {entry.bead.categories.length > 0
                          ? entry.bead.categories
                              .map((category) =>
                                categoryName(category, language),
                              )
                              .join(' · ')
                          : t('catalog.type.all')}
                        {' · '}
                        {entry.bead.sizeMm} mm
                      </p>
                    </div>
                    <span className="rounded-full border border-border bg-surface-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                      ×{entry.quantity}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              disabled={piece.stock <= 0}
              leftIcon={<ShoppingBag aria-hidden className="size-4" />}
              onClick={() =>
                requestAddToCart({
                  id: piece.id,
                  name: piece.name,
                  slug: piece.slug,
                  price: piece.price,
                  stock: piece.stock,
                  coverImage: piece.coverImage,
                })
              }
            >
              {piece.stock <= 0
                ? t('catalog.stock.out')
                : t('catalog.detail.addToCart')}
            </Button>
            <p className="max-w-xs text-xs text-muted-foreground">
              {t('catalog.detail.cartNote')}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
