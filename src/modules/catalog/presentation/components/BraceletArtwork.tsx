import { cn } from '@core/presentation/utils/cn'

const FALLBACK_COLORS = ['#a3502f', '#c99a5b', '#647a58', '#e8dccb', '#6b4a38', '#b9846a']

/**
 * The drawn stand-in for a bracelet without photography: a ring of beads in
 * the piece's own colours, so a new listing still looks like jewellery.
 */
export function BraceletArtwork({
  colors = [],
  className,
  beads = 12,
}: {
  colors?: string[]
  className?: string
  beads?: number
}) {
  const palette = colors.length > 0 ? colors : FALLBACK_COLORS

  return (
    <div
      aria-hidden
      className={cn(
        'relative grid aspect-square w-full place-items-center overflow-hidden rounded-[var(--radius-card)] bg-surface-muted',
        className,
      )}
    >
      <div className="absolute inset-[12%] rounded-full border border-dashed border-border" />
      <div className="absolute inset-[26%] rounded-full border border-primary/10" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.55),transparent_60%)] dark:bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.08),transparent_60%)]" />

      {Array.from({ length: beads }).map((_, index) => {
        const angle = (index / beads) * 360
        const color = palette[index % palette.length]
        return (
          <span
            key={index}
            className="absolute left-1/2 top-1/2 size-[7%] rounded-full shadow-sm ring-1 ring-black/10 dark:ring-white/10"
            style={{
              backgroundColor: color,
              transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-38%)`,
            }}
          />
        )
      })}

      <span className="relative font-display text-3xl text-primary/70">y</span>
    </div>
  )
}
