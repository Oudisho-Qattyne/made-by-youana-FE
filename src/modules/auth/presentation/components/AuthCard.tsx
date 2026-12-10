import type { ReactNode } from 'react'

export interface AuthCardProps {
  title: string
  subtitle: string
  children: ReactNode
  footer?: ReactNode
}

export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-[var(--radius-card)] border border-border bg-surface p-6 shadow-sm sm:p-8">
        <span
          aria-hidden
          className="grid size-10 place-items-center rounded-full bg-primary font-display text-xl text-primary-foreground"
        >
          y
        </span>
        <h1 className="mt-4 font-display text-3xl leading-tight text-foreground">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {subtitle}
        </p>
        <div className="mt-6">{children}</div>
      </div>
      {footer ? (
        <div className="mt-4 text-center text-sm text-muted-foreground">{footer}</div>
      ) : null}
    </div>
  )
}
