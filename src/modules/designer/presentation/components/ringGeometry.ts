/** Geometry of the bracelet ring. All sizes are percentages of the square. */

/** The ring line sits at this distance from the centre. */
export const RING_RADIUS_PERCENT = 33

/** A full bracelet is about 18 cm around. Beads keep this real scale. */
export const BRACELET_CIRCUMFERENCE_MM = 180

/** Beads almost touch; a hairline keeps the photos apart. */
const SHARE = 0.96

/** The ring's length in percent of the square, used to scale millimetres. */
export const RING_CIRCUMFERENCE_PERCENT = 2 * Math.PI * RING_RADIUS_PERCENT

/**
 * A bead of this many millimetres, in percent of the square. One millimetre
 * is the same width for every bead, so a 6 mm bead stays half a 12 mm bead
 * and a single bead never fills the whole ring.
 */
export function beadDiameterPercent(sizeMm: number): number {
  return (
    (Math.max(sizeMm, 0) / BRACELET_CIRCUMFERENCE_MM) *
    RING_CIRCUMFERENCE_PERCENT *
    SHARE
  )
}

export function totalSizeMm(sizes: number[]): number {
  return sizes.reduce((sum, size) => sum + size, 0)
}

export interface PlacedBead {
  /** Degrees clockwise from the top. */
  angleDeg: number
  /** Bead width, in percent of the square. */
  sizePercent: number
}

/**
 * Beads sit next to each other on the circle at their real size. When the
 * design is short, the free string is spread out as equal gaps; it never
 * makes the beads bigger. When the design is too long, every bead shrinks by
 * the same amount so the ring still closes.
 */
export function ringLayout(sizesMm: number[]): PlacedBead[] {
  const total = totalSizeMm(sizesMm)
  const fill = total > BRACELET_CIRCUMFERENCE_MM ? BRACELET_CIRCUMFERENCE_MM / total : 1
  const shares = sizesMm.map(
    (sizeMm) => (Math.max(sizeMm, 0) / BRACELET_CIRCUMFERENCE_MM) * fill,
  )
  const covered = shares.reduce((sum, share) => sum + share, 0)
  const gap = Math.max(0, 1 - covered) / Math.max(shares.length, 1)

  let cursor = 0
  return shares.map((share) => {
    const angleDeg = (cursor + share / 2) * 360
    cursor += share + gap
    return {
      angleDeg,
      sizePercent: share * RING_CIRCUMFERENCE_PERCENT * SHARE,
    }
  })
}

export interface RingPoint {
  left: number
  top: number
  /** The bead turns with its place on the ring. */
  angleDeg: number
}

/** A point on the ring at this angle; 0 is the top, 90 is the right side. */
export function ringPointAt(angleDeg: number): RingPoint {
  const radians = ((angleDeg - 90) * Math.PI) / 180
  return {
    left: 50 + RING_RADIUS_PERCENT * Math.cos(radians),
    top: 50 + RING_RADIUS_PERCENT * Math.sin(radians),
    angleDeg,
  }
}

/** The pointer's place on the ring, in degrees clockwise from the top. */
function angleAtPoint(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
): number {
  const centreX = rect.left + rect.width / 2
  const centreY = rect.top + rect.height / 2
  const degrees = (Math.atan2(clientY - centreY, clientX - centreX) * 180) / Math.PI + 90
  return (degrees + 360) % 360
}

/**
 * Which slot on the ring is nearest to a point on the screen. Beads do not
 * have to be evenly spaced, so this compares the pointer's angle with the
 * angle of every bead.
 */
export function slotAtPoint(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  sizesMm: number[],
): number {
  const count = sizesMm.length
  if (count === 0) return 0

  const layout = ringLayout(sizesMm)
  const degrees = angleAtPoint(clientX, clientY, rect)

  let nearest = 0
  let nearestGap = Number.POSITIVE_INFINITY
  layout.forEach((placed, index) => {
    let gap = Math.abs(placed.angleDeg - degrees)
    if (gap > 180) gap = 360 - gap
    if (gap < nearestGap) {
      nearestGap = gap
      nearest = index
    }
  })

  // The slot after the nearest bead when the pointer is clockwise of it.
  const offset = (degrees - layout[nearest].angleDeg + 360) % 360
  return offset <= 180 ? nearest + 1 : nearest
}

export function insideRect(
  rect: { left: number; top: number; width: number; height: number },
  clientX: number,
  clientY: number,
): boolean {
  return (
    clientX >= rect.left &&
    clientX <= rect.left + rect.width &&
    clientY >= rect.top &&
    clientY <= rect.top + rect.height
  )
}
