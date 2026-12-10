import type { GuestLine } from '../../domain/entities/cart'

const STORAGE_KEY = 'mby.cart.guest'

export function readGuestCart(): GuestLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (line): line is GuestLine =>
        Boolean(line) &&
        typeof line === 'object' &&
        typeof (line as GuestLine).braceletId === 'number' &&
        typeof (line as GuestLine).quantity === 'number',
    )
  } catch {
    return []
  }
}

export function writeGuestCart(lines: GuestLine[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
  } catch {
    /* private mode: the cart lives for this tab only */
  }
}
