import type { BraceletSummary } from '../../domain/entities/bracelet'
import { BraceletCard } from './BraceletCard'
import { BraceletCardSkeleton } from './BraceletCardSkeleton'

export function BraceletGrid({
  bracelets,
  loading = false,
  skeletonCount = 3,
}: {
  bracelets: BraceletSummary[]
  loading?: boolean
  skeletonCount?: number
}) {
  if (loading) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: skeletonCount }).map((_, index) => (
          <BraceletCardSkeleton key={index} />
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {bracelets.map((bracelet) => (
        <BraceletCard key={bracelet.id} bracelet={bracelet} />
      ))}
    </div>
  )
}
