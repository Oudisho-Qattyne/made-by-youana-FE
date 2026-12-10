export type ClassValue =
  | string
  | number
  | null
  | undefined
  | false
  | ClassValue[]
  | Record<string, boolean | null | undefined>

/** Tiny `clsx` replacement so core does not pull a dependency for this. */
export function cn(...values: ClassValue[]): string {
  const parts: string[] = []

  for (const value of values) {
    if (!value) continue
    if (typeof value === 'string' || typeof value === 'number') {
      parts.push(String(value))
      continue
    }
    if (Array.isArray(value)) {
      const nested = cn(...value)
      if (nested) parts.push(nested)
      continue
    }
    for (const [key, active] of Object.entries(value)) {
      if (active) parts.push(key)
    }
  }

  return parts.join(' ')
}
