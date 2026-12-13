import { Link, NavLink, Outlet } from 'react-router-dom'

import { useLanguage } from '@core/infrastructure/i18n'
import { cn } from '@core/presentation/utils/cn'

const TABS = [
  { to: '/admin', label: 'admin.nav.beads', end: true },
  { to: '/admin/categories', label: 'admin.nav.categories', end: false },
  { to: '/admin/bracelets', label: 'admin.nav.bracelets', end: false },
  { to: '/admin/feed', label: 'admin.nav.feed', end: false },
  { to: '/admin/chat', label: 'admin.nav.chat', end: false },
  { to: '/admin/customers', label: 'admin.nav.customers', end: false },
  { to: '/admin/orders', label: 'admin.nav.orders', end: false },
  { to: '/admin/settings', label: 'admin.nav.settings', end: false },
] as const

export function AdminLayout() {
  const { t } = useLanguage()

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            {t('admin.eyebrow')}
          </p>
          <h1 className="mt-2 font-display text-4xl text-foreground">
            {t('admin.title')}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            {t('admin.subtitle')}
          </p>
        </div>
        <Link
          to="/shop"
          className="rounded-full border border-border bg-surface px-4 py-2 text-xs font-medium text-muted-foreground transition hover:text-foreground"
        >
          {t('admin.backToShop')}
        </Link>
      </header>

      <nav className="mt-6 flex flex-wrap gap-2 border-b border-border pb-3">
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              cn(
                'rounded-full px-4 py-1.5 text-sm font-medium transition',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-surface-muted hover:text-foreground',
              )
            }
          >
            {t(tab.label)}
          </NavLink>
        ))}
      </nav>

      <div className="mt-6">
        <Outlet />
      </div>
    </div>
  )
}
