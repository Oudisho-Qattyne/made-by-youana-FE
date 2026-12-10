import { useEffect, useRef, useState } from 'react'

import { useLanguage } from '../../infrastructure/i18n'
import { useSite } from '../../infrastructure/site'

const SEEN_KEY = 'mby.splash.seen'

function markSeen() {
  try {
    window.localStorage.setItem(SEEN_KEY, '1')
  } catch {
    /* private mode: treat it as seen for this page load only */
  }
}

/**
 * The branding video, once. Reduced-motion users and returning visitors never
 * see it, and a broken file dismisses itself instead of covering the shop.
 */
export function SplashScreen() {
  const { t } = useLanguage()
  const { settings } = useSite()
  const [visible, setVisible] = useState(false)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const skipRef = useRef<HTMLButtonElement | null>(null)

  const close = () => {
    markSeen()
    setVisible(false)
  }

  useEffect(() => {
    const src = settings.splashVideo
    if (!src) return
    try {
      if (window.localStorage.getItem(SEEN_KEY)) return
    } catch {
      /* continue: a session without storage can still show it */
    }
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    setVisible(true)
  }, [settings.splashVideo])

  useEffect(() => {
    if (!visible) return
    skipRef.current?.focus()
    // Mark it after a moment, not during the first effect pass: StrictMode
    // remounts effects in development and would otherwise hide the video.
    const seenTimer = window.setTimeout(markSeen, 1500)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      window.clearTimeout(seenTimer)
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [visible])

  if (!visible || !settings.splashVideo) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('splash.label')}
      className="fixed inset-0 z-[100] grid place-items-center bg-background"
    >
      <video
        ref={videoRef}
        src={settings.splashVideo}
        muted
        autoPlay
        loop
        playsInline
        preload="auto"
        aria-hidden
        onError={() => setVisible(false)}
        className="max-h-dvh w-full max-w-6xl object-contain"
      />

      <button
        ref={skipRef}
        type="button"
        onClick={close}
        className="absolute end-4 top-4 rounded-full border border-border bg-surface/90 px-4 py-2 text-sm font-medium text-foreground shadow-sm backdrop-blur transition hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {t('splash.skip')}
      </button>
    </div>
  )
}
