import { useEffect, useState, useSyncExternalStore } from 'react'
import { LogOut, Mail, MessageCircle, Monitor, Moon, Phone, ShoppingBag, Sun } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'

import { cartCountStore } from '../../infrastructure/cart-count'

import { useAuth } from '../../infrastructure/auth'
import { useLanguage } from '../../infrastructure/i18n'
import { useSite } from '../../infrastructure/site'
import type { Language, TranslationKey } from '../../infrastructure/i18n'
import { useTheme } from '../../infrastructure/theme/ThemeProvider'
import { useToast } from '../ui/feedback/Toast'
import { Spinner } from '../ui/state/Spinner'

const NAV_LINKS: { to: string; key: TranslationKey }[] = [
  { to: '/shop', key: 'nav.shop' },
  { to: '/beads', key: 'nav.beads' },
]

const NAV_SOON: TranslationKey[] = ['nav.designer', 'nav.feed']

const THEME_ICON = {
  light: Sun,
  dark: Moon,
  system: Monitor,
} as const

export function StorefrontLayout() {
  const { t, language, setLanguage, languages } = useLanguage()
  const { theme, resolvedTheme, cycleTheme } = useTheme()
  const { status, user, logout } = useAuth()
  const { settings } = useSite()
  const toast = useToast()
  const [announcementHidden, setAnnouncementHidden] = useState(false)
  const ThemeIcon = THEME_ICON[theme]
  const cartCount = useSyncExternalStore(
    cartCountStore.subscribe,
    cartCountStore.getSnapshot,
  )

  const handleSignOut = () => {
    logout()
    toast.success(t('auth.toast.signedOut'))
    // No manual redirect: a guarded page sends you to /login by itself.
  }

  // A dismissal sticks to the current announcement text only.
  useEffect(() => {
    if (!settings.announcement) return
    try {
      setAnnouncementHidden(
        window.localStorage.getItem('mby.announcement.dismissed') ===
          settings.announcement,
      )
    } catch {
      setAnnouncementHidden(false)
    }
  }, [settings.announcement])

  const dismissAnnouncement = () => {
    setAnnouncementHidden(true)
    try {
      window.localStorage.setItem(
        'mby.announcement.dismissed',
        settings.announcement,
      )
    } catch {
      /* private mode: it stays dismissed for this render */
    }
  }

  const logoTile = (
    <span
      aria-hidden
      className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-primary font-display text-lg text-primary-foreground shadow-sm transition-transform group-hover:rotate-6"
    >
      {settings.logo ? (
        <img src={settings.logo} alt="" className="size-full object-cover" />
      ) : (
        (settings.shopName.trim().charAt(0) || 'y').toUpperCase()
      )}
    </span>
  )

  return (
    <div className="flex min-h-dvh flex-col">
      {settings.announcement && !announcementHidden ? (
        <div
          role="status"
          className="relative border-b border-primary/20 bg-primary-soft px-10 py-2 text-center text-xs text-primary"
        >
          <p className="mx-auto max-w-4xl">{settings.announcement}</p>
          <button
            type="button"
            onClick={dismissAnnouncement}
            aria-label={t('site.announcement.dismiss')}
            title={t('site.announcement.dismiss')}
            className="absolute end-3 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-primary/80 transition hover:bg-primary/10 hover:text-primary"
          >
            ×
          </button>
        </div>
      ) : null}

      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="group flex min-w-0 items-center gap-2.5">
            {logoTile}
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="max-w-[7rem] truncate font-display text-base tracking-tight sm:max-w-[14rem] sm:text-lg">
                {settings.shopName}
              </span>
              <span className="hidden max-w-52 truncate text-[10px] uppercase tracking-[0.2em] text-muted-foreground sm:block">
                {settings.tagline}
              </span>
            </span>
          </Link>

          <nav
            aria-label={t('nav.shop')}
            className="hidden items-center gap-6 text-sm text-muted-foreground lg:flex"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="transition hover:text-foreground"
              >
                {t(item.key)}
              </Link>
            ))}
            {NAV_SOON.map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                {t(item)}
                <span className="rounded-full border border-border bg-surface-muted px-1.5 py-0.5 text-[9px] uppercase tracking-wide text-muted-foreground">
                  {t('nav.soon')}
                </span>
              </span>
            ))}
            {user?.role === 'admin' ? (
              <Link
                to="/admin"
                className="rounded-full border border-primary/30 bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary transition hover:bg-primary/15"
              >
                {t('nav.admin')}
              </Link>
            ) : null}
          </nav>

          <div className="flex items-center gap-1 sm:gap-1.5">
            <label className="sr-only" htmlFor="language-select">
              {t('language.label')}
            </label>
            <select
              id="language-select"
              value={language}
              onChange={(event) => setLanguage(event.target.value as Language)}
              className="h-9 max-w-20 cursor-pointer rounded-full border border-border bg-surface px-2 text-xs font-medium text-foreground outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15 sm:max-w-none sm:px-3"
            >
              {languages.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={cycleTheme}
              aria-label={t('theme.toggle')}
              title={`${t('theme.label')}: ${t(
                `theme.${theme}` as TranslationKey,
              )}`}
              className="hidden size-9 place-items-center rounded-full border border-border bg-surface text-muted-foreground transition hover:text-foreground sm:grid"
            >
              <ThemeIcon aria-hidden className="size-4" />
              <span className="sr-only">{resolvedTheme}</span>
            </button>

            <Link
              to="/cart"
              aria-label={t('nav.cart')}
              title={t('nav.cart')}
              className="relative grid size-9 place-items-center rounded-full border border-border bg-surface text-muted-foreground transition hover:text-foreground"
            >
              <ShoppingBag aria-hidden className="size-4" />
              {cartCount > 0 ? (
                <span className="absolute -end-1 -top-1 min-w-4 rounded-full bg-primary px-1 text-center text-[10px] font-semibold leading-4 text-primary-foreground">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              ) : null}
            </Link>

            {status === 'loading' ? (
              <span className="grid size-9 place-items-center text-muted-foreground">
                <Spinner size="sm" />
              </span>
            ) : status === 'authenticated' && user ? (
              <div className="flex items-center gap-1">
                <Link
                  to="/orders"
                  className="hidden rounded-full px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition hover:text-foreground sm:block"
                >
                  {t('nav.orders')}
                </Link>
                <Link
                  to="/account"
                  title={user.email}
                  className="hidden max-w-32 truncate rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-primary/40 hover:text-primary sm:block"
                >
                  {user.displayName || user.email}
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  aria-label={t('nav.signOut')}
                  title={t('nav.signOut')}
                  className="grid size-9 place-items-center rounded-full border border-border bg-surface text-muted-foreground transition hover:text-foreground"
                >
                  <LogOut aria-hidden className="size-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/login"
                  className="rounded-full px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition hover:text-foreground"
                >
                  {t('nav.signIn')}
                </Link>
                <Link
                  to="/register"
                  className="hidden rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-sm transition hover:bg-primary/90 sm:block"
                >
                  {t('nav.register')}
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-border/70 bg-surface-muted/40">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-8 text-xs text-muted-foreground sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link to="/" className="flex items-center gap-2">
              {settings.logo ? (
                <img
                  src={settings.logo}
                  alt=""
                  className="size-7 rounded-full border border-border object-cover"
                />
              ) : (
                <span
                  aria-hidden
                  className="grid size-7 place-items-center rounded-full bg-primary font-display text-sm text-primary-foreground"
                >
                  {(settings.shopName.trim().charAt(0) || 'y').toUpperCase()}
                </span>
              )}
              <span className="font-display text-sm text-foreground">
                {settings.shopName}
              </span>
            </Link>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              {settings.contactEmail ? (
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="inline-flex items-center gap-1.5 transition hover:text-foreground"
                >
                  <Mail aria-hidden className="size-3.5" />
                  {settings.contactEmail}
                </a>
              ) : null}
              {settings.contactPhone ? (
                <a
                  href={`tel:${settings.contactPhone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 transition hover:text-foreground"
                >
                  <Phone aria-hidden className="size-3.5" />
                  {settings.contactPhone}
                </a>
              ) : null}
              {settings.instagramUrl ? (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="transition hover:text-foreground"
                >
                  {t('site.contact.instagram')}
                </a>
              ) : null}
              {settings.whatsappUrl ? (
                <a
                  href={settings.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 transition hover:text-foreground"
                >
                  <MessageCircle aria-hidden className="size-3.5" />
                  {t('site.contact.whatsapp')}
                </a>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
            <p>{t('home.footer.made')}</p>
            <p>
              © {new Date().getFullYear()} {settings.shopName}.{' '}
              {t('home.footer.rights')}
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
