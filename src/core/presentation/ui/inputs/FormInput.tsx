import { useId } from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import type { FieldValues, Path } from 'react-hook-form'

import { useLanguage } from '../../../infrastructure/i18n'
import { cn } from '../../utils/cn'
import { Input } from './Input'
import type { InputType, SelectOption } from './Input'
import {
  errorClasses,
  hintClasses,
  inputBaseClasses,
  labelClasses,
  requiredMarkClasses,
} from './styles'

export interface FormInputProps<TValues extends FieldValues = FieldValues> {
  name: Path<TValues>
  type?: InputType
  label?: string
  placeholder?: string
  hint?: string
  required?: boolean
  disabled?: boolean
  hidden?: boolean
  className?: string
  /** For `select`. A placeholder becomes the empty option. */
  options?: SelectOption[]
  rows?: number
  min?: number
  max?: number
  step?: number | string
  multiple?: boolean
  accept?: string
  autoComplete?: string
}

/**
 * React Hook Form-aware input. Every field type the shop needs goes through
 * this one component so validation, labels and error text stay identical.
 */
export function FormInput<TValues extends FieldValues = FieldValues>({
  name,
  type = 'text',
  label,
  placeholder,
  hint,
  required = false,
  disabled = false,
  hidden = false,
  className,
  options,
  rows,
  min,
  max,
  step,
  multiple,
  accept,
  autoComplete,
}: FormInputProps<TValues>) {
  const { t } = useLanguage()
  const { control } = useFormContext<TValues>()
  const generatedId = useId()
  const inputId = `${generatedId}-${name}`

  if (hidden) return null

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const error = fieldState.error?.message
        const hintId = hint ? `${inputId}-hint` : undefined
        const errorId = error ? `${inputId}-error` : undefined
        const describedBy = errorId ?? hintId

        if (type === 'toggle') {
          return (
            <div className={cn('mb-4 w-full', className)}>
              <div className="flex items-center gap-3">
                <Input
                  id={inputId}
                  name={field.name}
                  type="toggle"
                  checked={Boolean(field.value)}
                  disabled={disabled}
                  invalid={Boolean(error)}
                  ariaLabel={label}
                  ariaDescribedBy={describedBy}
                  onCheckedChange={field.onChange}
                  onBlur={() => field.onBlur()}
                />
                {label ? (
                  <label
                    htmlFor={inputId}
                    className="cursor-pointer text-sm font-medium text-foreground"
                  >
                    {label}
                    {required ? (
                      <span className={cn('ms-0.5', requiredMarkClasses)}>*</span>
                    ) : null}
                  </label>
                ) : null}
              </div>
              {error ? (
                <div id={errorId} className={errorClasses}>
                  {error}
                </div>
              ) : hint ? (
                <div id={hintId} className={hintClasses}>
                  {hint}
                </div>
              ) : null}
            </div>
          )
        }

        return (
          <div className={cn('mb-4 w-full', className)}>
            {label ? (
              <label htmlFor={inputId} className={labelClasses}>
                {label}
                {required ? (
                  <span className={cn('ms-0.5', requiredMarkClasses)}>*</span>
                ) : null}
              </label>
            ) : null}

            <Input
              id={inputId}
              name={field.name}
              type={type}
              value={
                type === 'file' ? undefined : (field.value as string | number | null)
              }
              placeholder={placeholder}
              disabled={disabled}
              invalid={Boolean(error)}
              options={options}
              rows={rows}
              min={min}
              max={max}
              step={step}
              multiple={multiple}
              accept={accept}
              autoComplete={autoComplete}
              ariaLabel={!label ? t('common.required') : undefined}
              ariaDescribedBy={describedBy}
              onChange={(value) => field.onChange(value)}
              onFilesChange={(files) => field.onChange(files?.[0] ?? null)}
              onBlur={() => field.onBlur()}
            />

            {error ? (
              <div id={errorId} className={errorClasses}>
                {error}
              </div>
            ) : hint ? (
              <div id={hintId} className={hintClasses}>
                {hint}
              </div>
            ) : null}
          </div>
        )
      }}
    />
  )
}

/** Exported so composite inputs can reuse the exact same ring/border styling. */
export const formInputClasses = inputBaseClasses
