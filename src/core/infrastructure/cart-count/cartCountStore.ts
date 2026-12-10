/**
 * A tiny observable the header can read without importing the cart module.
 * The cart module keeps it in sync; core never knows what a cart is.
 */
let count = 0
const listeners = new Set<() => void>()

export const cartCountStore = {
  getSnapshot: () => count,
  set(next: number) {
    const safe = Number.isFinite(next) ? Math.max(0, Math.trunc(next)) : 0
    if (safe === count) return
    count = safe
    listeners.forEach((listener) => listener())
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
}
