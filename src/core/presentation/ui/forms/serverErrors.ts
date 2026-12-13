import type { FieldValues, Path, UseFormReturn } from 'react-hook-form'

import { isApiError } from '../../../infrastructure/api'

/** `size_mm` → `sizeMm`, so a server field name finds the form field. */
export function fieldNameFromApi(key: string): string {
  return key.replace(/_([a-z0-9])/g, (_, letter: string) => letter.toUpperCase())
}

/**
 * Puts each server field error under its own input. Returns true when at least
 * one message landed on a field, so the form can skip a general banner.
 */
export function applyServerErrors<TValues extends FieldValues>(
  methods: UseFormReturn<TValues>,
  error: unknown,
  knownFields: readonly Path<TValues>[],
): boolean {
  if (!isApiError(error) || !error.isValidationError) return false

  let applied = false
  for (const [key, messages] of Object.entries(error.fieldErrors)) {
    const name = fieldNameFromApi(key) as Path<TValues>
    const message = messages?.[0]
    if (!message || !knownFields.includes(name)) continue
    methods.setError(name, { type: 'server', message })
    applied = true
  }
  return applied
}
