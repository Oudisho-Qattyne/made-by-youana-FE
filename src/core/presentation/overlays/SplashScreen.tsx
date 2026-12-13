import { useEffect, useRef, useState } from 'react'
import { Play, Volume2, VolumeX } from 'lucide-react'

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
 * The branding video, once, with sound. Browsers block autoplay with sound, so
 * a visitor who gets blocked sees a "play with sound" button. Reduced-motion
 * users never see it, and a broken file dismisses itself.
 */
export function SplashScreen() {
  const { t } = useLanguage()
  const { settings } = useSite()
  const [visible, setVisible] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const [muted, setMuted] = useState(false)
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
    const video = videoRef.current
    if (video) {
      void video.play().catch(() => setBlocked(true))
    }
    skipRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [visible])

  const playWithSound = () => {
    const video = videoRef.current
    if (!video) return
    setMuted(false)
    video.muted = false
    video
      .play()
      .then(() => setBlocked(false))
      .catch(() => setBlocked(true))
  }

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
        muted={muted}
        autoPlay
        playsInline
        preload="auto"
        aria-hidden
        onPlaying={() => setBlocked(false)}
        onEnded={close}
        onError={() => setVisible(false)}
        /* Phones get a full-screen clip; wider screens keep the whole frame. */
        className="h-dvh w-full object-cover sm:max-w-6xl sm:object-contain"
      />

      {blocked ? (
        <button
          type="button"
          onClick={playWithSound}
          className="absolute inset-0 grid place-items-center bg-foreground/35 text-primary-foreground backdrop-blur-[2px] transition"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium shadow-lg">
            <Play aria-hidden className="size-4" />
            {t('splash.play')}
          </span>
        </button>
      ) : null}

      <div className="absolute end-4 top-4 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            const video = videoRef.current
            const next = !muted
            setMuted(next)
            if (video) video.muted = next
          }}
          aria-label={muted ? t('splash.soundOn') : t('splash.soundOff')}
          title={muted ? t('splash.soundOn') : t('splash.soundOff')}
          className="grid size-10 place-items-center rounded-full border border-border bg-surface/90 text-foreground shadow-sm backdrop-blur transition hover:bg-surface"
        >
          {muted ? (
            <VolumeX aria-hidden className="size-4" />
          ) : (
            <Volume2 aria-hidden className="size-4" />
          )}
        </button>

        <button
          ref={skipRef}
          type="button"
          onClick={close}
          className="rounded-full border border-border bg-surface/90 px-4 py-2 text-sm font-medium text-foreground shadow-sm backdrop-blur transition hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {t('splash.skip')}
        </button>
      </div>
    </div>
  )
}
