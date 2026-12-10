import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

import { useLanguage } from '../../infrastructure/i18n'
import { Button } from '../ui/buttons/Button'

interface Labels {
  title: string
  body: string
  reload: string
}

interface State {
  hasError: boolean
}

class Boundary extends Component<{ labels: Labels; children: ReactNode }, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Keep the console useful for the owner; the page shows the readable copy.
    console.error('Unhandled UI error', error, info.componentStack)
  }

  render() {
    if (!this.state.hasError) return this.props.children
    const { labels } = this.props
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
        <p className="font-display text-5xl text-primary">!</p>
        <h1 className="mt-4 font-display text-3xl text-foreground">{labels.title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">{labels.body}</p>
        <Button className="mt-6" onClick={() => window.location.reload()}>
          {labels.reload}
        </Button>
      </div>
    )
  }
}

/** Translated crash screen for the whole app. */
export function AppErrorBoundary({ children }: { children: ReactNode }) {
  const { t } = useLanguage()
  return (
    <Boundary
      labels={{
        title: t('errorBoundary.title'),
        body: t('errorBoundary.body'),
        reload: t('errorBoundary.reload'),
      }}
    >
      {children}
    </Boundary>
  )
}
