import { useEffect, useState, useSyncExternalStore } from 'react'
import {
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  Monitor,
  Moon,
  Phone,
  ShoppingBag,
  Sun,
  X,
} from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router-dom'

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
  { to: '/designer', key: 'nav.designer' },
  { to: '/feed', key: 'nav.feed' },
  { to: '/chat', key: 'nav.chat' },
]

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
  const location = useLocation()
  const [announcementHidden, setAnnouncementHidden] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const ThemeIcon = THEME_ICON[theme]
  const cartCount = useSyncExternalStore(
    cartCountStore.subscribe,
    cartCountStore.getSnapshot,
  )

  const handleSignOut = () => {
    setMenuOpen(false)
    logout()
    toast.success(t('auth.toast.signedOut'))
    // No manual redirect: a guarded page sends you to /login by itself.
  }

  // The drawer closes every time the route changes.
  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [menuOpen])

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

  const languageSelect = (id: string, className?: string) => (
    <>
      <label className="sr-only" htmlFor={id}>
        {t('language.label')}
      </label>
      <select
        id={id}
        value={language}
        onChange={(event) => setLanguage(event.target.value as Language)}
        className={
          className ??
          'h-9 cursor-pointer rounded-full border border-border bg-surface px-3 text-xs font-medium text-foreground outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15'
        }
      >
        {languages.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </>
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
            aria-label={t('nav.menu.title')}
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
            <span className="hidden sm:block">
              {languageSelect('language-select')}
            </span>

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

            <div className="hidden items-center gap-1 lg:flex">
              {status === 'loading' ? (
                <span className="grid size-9 place-items-center text-muted-foreground">
                  <Spinner size="sm" />
                </span>
              ) : status === 'authenticated' && user ? (
                <>
                  <Link
                    to="/orders"
                    className="rounded-full px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition hover:text-foreground"
                  >
                    {t('nav.orders')}
                  </Link>
                  <Link
                    to="/account"
                    title={user.email}
                    className="max-w-32 truncate rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-primary/40 hover:text-primary"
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
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="rounded-full px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition hover:text-foreground"
                  >
                    {t('nav.signIn')}
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-sm transition hover:bg-primary/90"
                  >
                    {t('nav.register')}
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t('nav.menu.open')}
              aria-expanded={menuOpen}
              aria-controls="storefront-drawer"
              className="grid size-9 place-items-center rounded-full border border-border bg-surface text-muted-foreground transition hover:text-foreground lg:hidden"
            >
              <Menu aria-hidden className="size-4" />
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label={t('nav.menu.close')}
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 animate-fade bg-foreground/40 backdrop-blur-[2px]"
          />
          <div
            id="storefront-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={t('nav.menu.title')}
            className="absolute inset-y-0 start-0 flex w-80 max-w-[86vw] animate-fade flex-col border-e border-border bg-surface shadow-xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
              <span className="flex min-w-0 items-center gap-2.5">
                {logoTile}
                <span className="truncate font-display text-base text-foreground">
                  {settings.shopName}
                </span>
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={t('nav.menu.close')}
                className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition hover:bg-surface-muted hover:text-foreground"
              >
                <X aria-hidden className="size-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-4">
              <nav
                aria-label={t('nav.menu.title')}
                className="flex flex-col gap-1"
              >
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition hover:bg-surface-muted"
                  >
                    {t(item.key)}
                  </Link>
                ))}
                {user?.role === 'admin' ? (
                  <Link
                    to="/admin"
                    className="rounded-xl bg-primary-soft px-3 py-2.5 text-sm font-medium text-primary transition hover:bg-primary/15"
                  >
                    {t('nav.admin')}
                  </Link>
                ) : null}
              </nav>

              <div className="my-4 border-t border-border" />

              {status === 'loading' ? (
                <p className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground">
                  <Spinner size="sm" />
                  {t('common.loading')}
                </p>
              ) : status === 'authenticated' && user ? (
                <div className="flex flex-col gap-1">
                  <p className="truncate px-3 pb-1 text-xs text-muted-foreground">
                    {user.displayName || user.email}
                  </p>
                  <Link
                    to="/account"
                    className="rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition hover:bg-surface-muted"
                  >
                    {t('nav.account')}
                  </Link>
                  <Link
                    to="/orders"
                    className="rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition hover:bg-surface-muted"
                  >
                    {t('nav.orders')}
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-start text-sm font-medium text-foreground transition hover:bg-surface-muted"
                  >
                    <LogOut aria-hidden className="size-4" />
                    {t('nav.signOut')}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-1">
                  <Link
                    to="/login"
                    className="rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition hover:bg-surface-muted"
                  >
                    {t('nav.signIn')}
                  </Link>
                  <Link
                    to="/register"
                    className="mt-1 rounded-full bg-primary px-3 py-2 text-center text-sm font-medium text-primary-foreground shadow-sm transition hover:bg-primary/90"
                  >
                    {t('nav.register')}
                  </Link>
                </div>
              )}

              <div className="my-4 border-t border-border" />

              <div className="flex items-center justify-between gap-2 px-3 py-1.5">
                <span className="text-sm text-muted-foreground">
                  {t('language.label')}
                </span>
                {languageSelect('language-select-drawer')}
              </div>

              <button
                type="button"
                onClick={cycleTheme}
                className="mt-1 flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition hover:bg-surface-muted"
              >
                <span>{t('theme.label')}</span>
                <span className="inline-flex items-center gap-1.5 text-foreground">
                  <ThemeIcon aria-hidden className="size-4" />
                  {t(`theme.${theme}` as TranslationKey)}
                </span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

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
