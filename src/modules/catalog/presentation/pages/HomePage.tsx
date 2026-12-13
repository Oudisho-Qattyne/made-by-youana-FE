import { Link } from 'react-router-dom'
import { Banknote, Gem, Sparkles } from 'lucide-react'

import { useLanguage } from '@core/infrastructure/i18n'
import type { TranslationKey } from '@core/infrastructure/i18n'
import { EmptyState } from '@core/presentation/ui/state/EmptyState'
import { ErrorState } from '@core/presentation/ui/state/ErrorState'

import { BraceletGrid } from '../components/BraceletGrid'
import { useBeads, useBracelets } from '../hooks/useCatalog'

const CARDS: {
  icon: typeof Gem
  title: TranslationKey
  body: TranslationKey
}[] = [
  { icon: Gem, title: 'home.cards.catalog.title', body: 'home.cards.catalog.body' },
  {
    icon: Sparkles,
    title: 'home.cards.designer.title',
    body: 'home.cards.designer.body',
  },
  {
    icon: Banknote,
    title: 'home.cards.delivery.title',
    body: 'home.cards.delivery.body',
  },
]

export function HomePage() {
  const { t } = useLanguage()
  const featured = useBracelets({ featured: true, ordering: 'ordering' })
  const beads = useBeads()

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:py-20">
      <section className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="animate-rise">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary-soft px-3 py-1 text-xs font-medium text-primary">
            <span aria-hidden className="size-1.5 rounded-full bg-primary" />
            {t('home.eyebrow')}
          </span>

          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            {t('brand.tagline')}
          </p>

          <h1 className="mt-3 font-display text-4xl leading-[1.05] text-foreground sm:text-5xl lg:text-6xl">
            {t('home.title')}
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
            {t('home.description')}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/shop"
              className="inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground shadow-sm transition hover:bg-primary/90"
            >
              {t('home.cta.shop')}
            </Link>
            <Link
              to="/beads"
              className="inline-flex h-11 items-center rounded-full border border-border bg-transparent px-6 text-sm font-medium text-foreground transition hover:bg-surface-muted"
            >
              {t('home.cta.palette')}
            </Link>
          </div>

          <p className="mt-6 max-w-xl border-s-2 border-primary/40 ps-4 text-sm leading-relaxed text-muted-foreground">
            {t('home.note')}
          </p>
        </div>

        <div className="mx-auto w-full max-w-md">
          <img
            src="/hero-made-by-youana.webp"
            alt={t('home.hero.imageAlt')}
            width={1024}
            height={1024}
            className="w-full rounded-[var(--radius-card)] object-cover shadow-sm"
          />
        </div>
      </section>

      <section className="mt-16 lg:mt-24">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              {t('catalog.featured.eyebrow')}
            </p>
            <h2 className="mt-2 font-display text-3xl text-foreground">
              {t('catalog.featured.title')}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              {t('catalog.featured.subtitle')}
            </p>
          </div>
          <Link
            to="/shop"
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            {t('catalog.featured.viewAll')}
          </Link>
        </div>

        <div className="mt-6">
          {featured.isPending ? (
            <BraceletGrid bracelets={[]} loading skeletonCount={3} />
          ) : featured.isError ? (
            <ErrorState
              title={t('catalog.error.title')}
              description={t('catalog.error.body')}
              onRetry={() => void featured.refetch()}
            />
          ) : featured.data.results.length === 0 ? (
            <EmptyState
              title={t('catalog.empty.title')}
              description={t('catalog.empty.body')}
            />
          ) : (
            <BraceletGrid bracelets={featured.data.results} />
          )}
        </div>
      </section>

      {(beads.data ?? []).length > 0 ? (
        <section className="mt-16 rounded-[var(--radius-card)] border border-border bg-surface-muted/50 p-6 lg:mt-20 lg:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
                {t('catalog.palette.eyebrow')}
              </p>
              <h2 className="mt-2 font-display text-2xl text-foreground">
                {t('catalog.palette.title')}
              </h2>
              <p className="mt-1 max-w-xl text-sm text-muted-foreground">
                {t('catalog.palette.subtitle')}
              </p>
            </div>
            <Link
              to="/beads"
              className="text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              {t('catalog.palette.viewAll')}
            </Link>
          </div>

          <ul className="mt-5 flex flex-wrap gap-3">
            {(beads.data ?? []).slice(0, 10).map((bead) => (
              <li
                key={bead.id}
                className="flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs text-foreground"
              >
                <span
                  aria-hidden
                  className="size-3.5 rounded-full ring-1 ring-black/10 dark:ring-white/15"
                  style={{ backgroundColor: bead.colorHex }}
                />
                {bead.name}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-16 grid gap-4 sm:grid-cols-2 lg:mt-20 lg:grid-cols-3">
        {CARDS.map((card) => {
          const Icon = card.icon
          return (
            <article
              key={card.title}
              className="rounded-[var(--radius-card)] border border-border bg-surface p-6 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className="grid size-10 place-items-center rounded-full bg-surface-muted text-primary">
                <Icon aria-hidden className="size-5" />
              </span>
              <h2 className="mt-4 font-display text-lg text-foreground">
                {t(card.title)}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {t(card.body)}
              </p>
            </article>
          )
        })}
      </section>
    </div>
  )
}
