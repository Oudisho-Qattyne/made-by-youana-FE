import { Fragment, useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { FormProvider, useFormContext } from 'react-hook-form'
import type { FieldValues, Path, UseFormReturn } from 'react-hook-form'
import type { DefaultValues } from 'react-hook-form'
import type { ZodType } from 'zod'

import { useLanguage } from '../../../infrastructure/i18n'
import { useDynamicForm } from '../../hooks/useDynamicForm'
import { cn } from '../../utils/cn'
import { Button } from '../buttons/Button'
import { FormInput } from '../inputs/FormInput'
import type { FormInputProps } from '../inputs/FormInput'

/** One field in a declarative form. `group` places it in a GroupConfig card. */
export type FieldConfig<TValues extends FieldValues = FieldValues> = Omit<
  FormInputProps<TValues>,
  'name'
> & {
  name: Path<TValues>
  group?: string
  /** Escape hatch for composite fields; receives the form methods. */
  render?: (methods: UseFormReturn<TValues>) => ReactNode
}

export interface GroupConfig {
  group: string
  title?: string
  columns?: number
  /** Explicit rows of field names, when the default grid is not enough. */
  rows?: string[][]
  children?: GroupConfig[]
}

interface GroupedFields<TValues extends FieldValues> {
  group: string
  title?: string
  columns: number
  rows?: string[][]
  fields: FieldConfig<TValues>[]
  children?: GroupedFields<TValues>[]
}

/**
 * Splits fields into the declared groups, preserving group order and keeping
 * ungrouped fields at the end. Groups and fields that do not match are dropped.
 */
export function buildGroupedFields<TValues extends FieldValues>(
  fields: FieldConfig<TValues>[],
  groups?: GroupConfig[],
): {
  grouped: GroupedFields<TValues>[]
  ungrouped: FieldConfig<TValues>[]
} {
  const grouped: GroupedFields<TValues>[] = []
  const ungrouped: FieldConfig<TValues>[] = []

  if (!groups || groups.length === 0) {
    const order: string[] = []
    const map = new Map<string, FieldConfig<TValues>[]>()
    for (const field of fields) {
      if (!field.group) {
        ungrouped.push(field)
        continue
      }
      if (!map.has(field.group)) {
        order.push(field.group)
        map.set(field.group, [])
      }
      map.get(field.group)!.push(field)
    }
    for (const key of order) {
      const groupFields = map.get(key)!
      grouped.push({ group: key, columns: groupFields.length, fields: groupFields })
    }
    return { grouped, ungrouped }
  }

  const used = new Set<number>()

  const processGroup = (group: GroupConfig): GroupedFields<TValues> | null => {
    if (group.children?.length) {
      const children = group.children
        .map(processGroup)
        .filter((item): item is GroupedFields<TValues> => item !== null)
      if (children.length === 0) return null
      return { group: group.group, title: group.title, columns: 0, fields: [], children }
    }

    const groupFields: FieldConfig<TValues>[] = []
    fields.forEach((field, index) => {
      if (!used.has(index) && field.group === group.group) {
        used.add(index)
        groupFields.push(field)
      }
    })
    if (groupFields.length === 0) return null

    return {
      group: group.group,
      title: group.title,
      columns: group.columns ?? Math.min(groupFields.length, 2),
      rows: group.rows,
      fields: groupFields,
    }
  }

  for (const group of groups) {
    const item = processGroup(group)
    if (item) grouped.push(item)
  }

  fields.forEach((field, index) => {
    if (!used.has(index)) ungrouped.push(field)
  })

  return { grouped, ungrouped }
}

function renderField<TValues extends FieldValues>(
  field: FieldConfig<TValues>,
  methods: UseFormReturn<TValues>,
): ReactNode {
  if (field.render) {
    return <Fragment key={field.name}>{field.render(methods)}</Fragment>
  }
  return <FormInput key={field.name} {...field} />
}

function FieldGrid<TValues extends FieldValues>({
  fields,
  columns,
  rows,
  methods,
}: {
  fields: FieldConfig<TValues>[]
  columns: number
  rows?: string[][]
  methods: UseFormReturn<TValues>
}) {
  if (rows?.length) {
    return (
      <div className="space-y-3">
        {rows.map((rowFieldNames, rowIndex) => (
          <div
            key={rowIndex}
            className="grid gap-3"
            style={{ gridTemplateColumns: `repeat(${rowFieldNames.length}, minmax(0, 1fr))` }}
          >
            {rowFieldNames.map((fieldName) => {
              const field = fields.find((candidate) => candidate.name === fieldName)
              return field ? renderField(field, methods) : null
            })}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div
      className="grid gap-x-4"
      style={{ gridTemplateColumns: `repeat(${Math.max(columns, 1)}, minmax(0, 1fr))` }}
    >
      {fields.map((field) => renderField(field, methods))}
    </div>
  )
}

export interface GenericFormFieldsProps<TValues extends FieldValues> {
  methods: UseFormReturn<TValues>
  fields: FieldConfig<TValues>[]
  groups?: GroupConfig[]
}

export function GenericFormFields<TValues extends FieldValues>({
  methods,
  fields,
  groups,
}: GenericFormFieldsProps<TValues>) {
  const { grouped, ungrouped } = buildGroupedFields(fields, groups)

  const renderGroup = (item: GroupedFields<TValues>): ReactNode => {
    if (item.children?.length) {
      return (
        <section
          key={item.group}
          className="rounded-2xl border border-border bg-surface p-5"
        >
          {item.title ? (
            <h3 className="mb-4 font-display text-lg text-foreground">{item.title}</h3>
          ) : null}
          <div className="space-y-4">
            {item.children.map((child) => renderGroup(child))}
          </div>
        </section>
      )
    }

    return (
      <section
        key={item.group}
        className="rounded-2xl border border-border bg-surface p-5"
      >
        {item.title ? (
          <h3 className="mb-4 font-display text-lg text-foreground">{item.title}</h3>
        ) : null}
        <FieldGrid
          fields={item.fields}
          columns={item.columns}
          rows={item.rows}
          methods={methods}
        />
      </section>
    )
  }

  return (
    <div className="space-y-4">
      {grouped.map((item) => renderGroup(item))}
      {ungrouped.length > 0 ? (
        <div className="grid gap-x-4 sm:grid-cols-2">
          {ungrouped.map((field) => renderField(field, methods))}
        </div>
      ) : null}
    </div>
  )
}

export interface GenericFormProps<TValues extends FieldValues> {
  schema: ZodType<TValues>
  fields?: FieldConfig<TValues>[]
  groups?: GroupConfig[]
  defaultValues?: DefaultValues<TValues>
  onSubmit?: (values: TValues) => Promise<unknown> | unknown
  onReady?: (methods: UseFormReturn<TValues>) => void
  children?: ReactNode | ((methods: UseFormReturn<TValues>) => ReactNode)
  className?: string
  submitLabel?: string
  cancelLabel?: string
  onCancel?: () => void
}

function FormFooter<TValues extends FieldValues>({
  submitLabel,
  cancelLabel,
  onCancel,
}: {
  submitLabel: string
  cancelLabel: string
  onCancel?: () => void
}) {
  const { formState } = useFormContext<TValues>()
  return (
    <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
      {onCancel ? (
        <Button variant="ghost" onClick={onCancel}>
          {cancelLabel}
        </Button>
      ) : null}
      <Button type="submit" loading={formState.isSubmitting}>
        {submitLabel}
      </Button>
    </div>
  )
}

/**
 * Declarative form: a Zod schema plus field/group configs, rendered on React
 * Hook Form. `onReady` hands the methods out for a dialog's own footer.
 */
export function GenericForm<TValues extends FieldValues>({
  schema,
  fields = [],
  groups,
  defaultValues,
  onSubmit,
  onReady,
  children,
  className,
  submitLabel,
  cancelLabel,
  onCancel,
}: GenericFormProps<TValues>) {
  const { t } = useLanguage()
  const methods = useDynamicForm<TValues>({ schema, defaultValues })
  const readyRef = useRef(false)

  useEffect(() => {
    if (onReady && !readyRef.current) {
      readyRef.current = true
      onReady(methods)
    }
  }, [onReady, methods])

  const hasFooter = Boolean(submitLabel) || Boolean(onCancel)

  return (
    <FormProvider {...methods}>
      <form
        noValidate
        onSubmit={methods.handleSubmit(async (values) => {
          await onSubmit?.(values)
        })}
        className={cn('space-y-4', className)}
      >
        <GenericFormFields methods={methods} fields={fields} groups={groups} />

        {typeof children === 'function' ? children(methods) : children}

        {hasFooter ? (
          <FormFooter<TValues>
            submitLabel={submitLabel ?? t('common.save')}
            cancelLabel={cancelLabel ?? t('common.cancel')}
            onCancel={onCancel}
          />
        ) : null}
      </form>
    </FormProvider>
  )
}
