import type { PointerEvent, RefObject } from 'react'

import { cn } from '@core/presentation/utils/cn'

import type { RingBead } from '../../domain/entities/design'
import {
  RING_RADIUS_PERCENT,
  ringLayout,
  ringPointAt,
} from './ringGeometry'

interface BraceletRingProps {
  beads: RingBead[]
  /** Gap where a dragged bead would land. */
  hoverIndex: number | null
  draggingKey: number | null
  emptyHint: string
  containerRef: RefObject<HTMLDivElement | null>
  onBeadPointerDown: (index: number, event: PointerEvent<HTMLDivElement>) => void
}

/**
 * The bracelet as a circle. Each bead keeps its real millimetre size and sits
 * next to its neighbours on the ring, so the string reads like the real one.
 */
export function BraceletRing({
  beads,
  hoverIndex,
  draggingKey,
  emptyHint,
  containerRef,
  onBeadPointerDown,
}: BraceletRingProps) {
  const layout = ringLayout(beads.map((entry) => entry.bead.sizeMm))
  const marker =
    hoverIndex !== null && layout[hoverIndex]
      ? ringPointAt(layout[hoverIndex].angleDeg)
      : null

  return (
    <div
      ref={containerRef}
      className="relative mx-auto aspect-square w-full max-w-[540px] touch-none select-none"
    >
      <div
        aria-hidden
        className="absolute rounded-full border border-dashed border-border"
        style={{
          left: `${50 - RING_RADIUS_PERCENT}%`,
          top: `${50 - RING_RADIUS_PERCENT}%`,
          width: `${RING_RADIUS_PERCENT * 2}%`,
          height: `${RING_RADIUS_PERCENT * 2}%`,
        }}
      />

      {beads.length === 0 ? (
        <div className="absolute inset-0 grid place-items-center px-10 text-center">
          <p className="max-w-[16rem] text-sm text-muted-foreground">{emptyHint}</p>
        </div>
      ) : null}

      {marker ? (
        <span
          aria-hidden
          className="absolute z-20 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-primary/25"
          style={{ left: `${marker.left}%`, top: `${marker.top}%` }}
        />
      ) : null}

      {beads.map((entry, index) => {
        const placed = layout[index]
        if (!placed) return null
        const point = ringPointAt(placed.angleDeg)
        const active = draggingKey === entry.key
        return (
          <div
            key={entry.key}
            role="img"
            aria-label={entry.bead.name}
            onPointerDown={(event) => onBeadPointerDown(index, event)}
            className={cn(
              'absolute z-10 cursor-grab touch-none active:cursor-grabbing',
              active && 'z-0 opacity-30',
            )}
            style={{
              left: `${point.left}%`,
              top: `${point.top}%`,
              width: `${placed.sizePercent}%`,
              height: `${placed.sizePercent}%`,
              transform: `translate(-50%, -50%) rotate(${placed.angleDeg}deg)`,
            }}
          >
            {entry.bead.image ? (
              <img
                src={entry.bead.image}
                alt=""
                draggable={false}
                className="size-full object-contain drop-shadow-[0_2px_3px_rgba(0,0,0,0.3)]"
              />
            ) : (
              <span
                className="block size-full rounded-full border border-black/15 shadow-[inset_-2px_-3px_6px_rgba(0,0,0,0.25),inset_2px_2px_5px_rgba(255,255,255,0.55),0_2px_3px_rgba(0,0,0,0.3)]"
                style={{ backgroundColor: entry.bead.colorHex }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
