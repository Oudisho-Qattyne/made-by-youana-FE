import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { DefaultValues, FieldValues, Resolver, UseFormReturn } from 'react-hook-form'
import type { ZodType } from 'zod'

export interface DynamicFormOptions<TValues extends FieldValues> {
  schema: ZodType<TValues>
  defaultValues?: DefaultValues<TValues>
}

/**
 * Binds a Zod schema to React Hook Form. Kept in one place so forms cannot
 * drift into hand-rolled resolver wiring.
 */
export function useDynamicForm<TValues extends FieldValues>({
  schema,
  defaultValues,
}: DynamicFormOptions<TValues>): UseFormReturn<TValues> {
  // The resolver's generic input is wider than a specific form's values here;
  // the schema already constrains the fields, so one cast at the seam is safe.
  const resolver = zodResolver(schema as never) as unknown as Resolver<TValues>

  return useForm<TValues>({
    resolver,
    defaultValues,
    mode: 'onTouched',
  })
}
