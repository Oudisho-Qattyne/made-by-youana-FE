import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'

import { useLanguage } from '@core/infrastructure/i18n'
import { EmptyState } from '@core/presentation/ui/state/EmptyState'
import { ErrorState } from '@core/presentation/ui/state/ErrorState'
import { Button } from '@core/presentation/ui/buttons/Button'

import { BraceletGrid } from '../components/BraceletGrid'
import { useBracelets } from '../hooks/useCatalog'

const PAGE_SIZE = 12

const SORTS = [
  { value: 'ordering', key: 'catalog.sort.curated' },
  { value: '-created_at', key: 'catalog.sort.newest' },
  { value: 'price', key: 'catalog.sort.priceAsc' },
  { value: '-price', key: 'catalog.sort.priceDesc' },
  { value: 'name', key: 'catalog.sort.name' },
] as const

function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(timer)
  }, [value, delay])
  return debounced
}

export function ShopPage() {
  const { t } = useLanguage()
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<string>('ordering')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search)

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, sort])

  const bracelets = useBracelets({
    search: debouncedSearch,
    ordering: sort,
    page,
  })

  const totalPages = bracelets.data
    ? Math.max(1, Math.ceil(bracelets.data.count / PAGE_SIZE))
    : 1

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          {t('catalog.shop.eyebrow')}
        </p>
        <h1 className="mt-2 font-display text-4xl text-foreground">
          {t('catalog.shop.title')}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {t('catalog.shop.subtitle')}
        </p>
      </header>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative w-full sm:max-w-sm">
          <span className="sr-only">{t('catalog.search')}</span>
          <Search
            aria-hidden
            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t('catalog.searchPlaceholder')}
            className="h-10 w-full rounded-full border border-border bg-surface ps-9 pe-4 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/15"
          />
        </label>

        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          {t('catalog.sort.label')}
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="h-10 cursor-pointer rounded-full border border-border bg-surface px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-4 focus:ring-primary/15"
          >
            {SORTS.map((option) => (
              <option key={option.value} value={option.value}>
                {t(option.key)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        {bracelets.data
          ? t('catalog.results', { count: bracelets.data.count })
          : t('common.loading')}
      </p>

      <div className="mt-6">
        {bracelets.isPending ? (
          <BraceletGrid bracelets={[]} loading skeletonCount={6} />
        ) : bracelets.isError ? (
          <ErrorState
            title={t('catalog.error.title')}
            description={t('catalog.error.body')}
            onRetry={() => void bracelets.refetch()}
          />
        ) : bracelets.data.results.length === 0 ? (
          <EmptyState
            title={t('catalog.empty.title')}
            description={t('catalog.empty.body')}
          />
        ) : (
          <BraceletGrid bracelets={bracelets.data.results} />
        )}
      </div>

      {totalPages > 1 ? (
        <nav
          aria-label={t('catalog.pagination.label')}
          className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-4 text-sm"
        >
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            {t('catalog.pagination.previous')}
          </Button>
          <span className="text-xs text-muted-foreground">
            {t('catalog.pagination.page', { page, total: totalPages })}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            {t('catalog.pagination.next')}
          </Button>
        </nav>
      ) : null}
    </div>
  )
}
