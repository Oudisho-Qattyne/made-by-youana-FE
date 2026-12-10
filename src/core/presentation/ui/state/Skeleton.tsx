import { cn } from '../../utils/cn'

/** Neutral loading block; size it with the usual Tailwind classes. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'block animate-pulse rounded-lg bg-surface-muted',
        className,
      )}
    />
  )
}
