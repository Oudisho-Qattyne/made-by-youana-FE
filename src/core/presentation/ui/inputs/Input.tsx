import { ChevronDown } from 'lucide-react'

import { cn } from '../../utils/cn'
import { inputBaseClasses } from './styles'

export type InputType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'tel'
  | 'url'
  | 'search'
  | 'date'
  | 'textarea'
  | 'select'
  | 'toggle'
  | 'file'
  | 'color'

export interface SelectOption {
  value: string | number
  label: string
  disabled?: boolean
}

export interface InputProps {
  id?: string
  name?: string
  type?: InputType
  value?: string | number | null
  checked?: boolean
  placeholder?: string
  disabled?: boolean
  invalid?: boolean
  className?: string
  options?: SelectOption[]
  rows?: number
  min?: number | string
  max?: number | string
  step?: number | string
  multiple?: boolean
  accept?: string
  autoComplete?: string
  ariaLabel?: string
  ariaDescribedBy?: string
  onChange?: (value: string) => void
  onCheckedChange?: (checked: boolean) => void
  onFilesChange?: (files: FileList | null) => void
  onBlur?: () => void
}

const TOGGLE_TRACK =
  'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-border bg-surface-muted transition-colors peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:ring-4 peer-focus-visible:ring-primary/25'

/**
 * Presentational control used by `FormInput` and by table filters.
 * It knows nothing about React Hook Form.
 */
export function Input({
  id,
  name,
  type = 'text',
  value,
  checked = false,
  placeholder,
  disabled,
  invalid,
  className,
  options = [],
  rows = 3,
  min,
  max,
  step,
  multiple,
  accept,
  autoComplete,
  ariaLabel,
  ariaDescribedBy,
  onChange,
  onCheckedChange,
  onFilesChange,
  onBlur,
}: InputProps) {
  const aria = {
    'aria-invalid': invalid || undefined,
    'aria-describedby': ariaDescribedBy,
    'aria-label': ariaLabel,
  }

  if (type === 'textarea') {
    return (
      <textarea
        id={id}
        name={name}
        value={value ?? ''}
        rows={rows}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete={autoComplete}
        onBlur={onBlur}
        onChange={(event) => onChange?.(event.target.value)}
        className={cn(inputBaseClasses, 'min-h-24 resize-y', className)}
        {...aria}
      />
    )
  }

  if (type === 'select') {
    return (
      <div className={cn('relative', className)}>
        <select
          id={id}
          name={name}
          value={value ?? ''}
          disabled={disabled}
          onBlur={onBlur}
          onChange={(event) => onChange?.(event.target.value)}
          className={cn(inputBaseClasses, 'cursor-pointer appearance-none pe-9')}
          {...aria}
        >
          {placeholder ? <option value="">{placeholder}</option> : null}
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
      </div>
    )
  }

  if (type === 'toggle') {
    return (
      <label
        className={cn(
          'inline-flex cursor-pointer items-center gap-2.5',
          disabled && 'cursor-not-allowed opacity-60',
        )}
      >
        <input
          id={id}
          name={name}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onBlur={onBlur}
          onChange={(event) => onCheckedChange?.(event.target.checked)}
          className="peer sr-only"
          {...aria}
        />
        <span className={TOGGLE_TRACK}>
          <span
            aria-hidden
            className="absolute start-0.5 size-5 rounded-full bg-surface shadow-sm transition-transform peer-checked:translate-x-5 rtl:peer-checked:-translate-x-5"
          />
        </span>
      </label>
    )
  }

  if (type === 'color') {
    const hex =
      typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value)
        ? value
        : '#c96a81'
    return (
      <div className={cn('flex items-center gap-3', className)}>
        <label
          className="relative size-11 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-border shadow-sm"
          style={{ backgroundColor: hex }}
        >
          <input
            id={id}
            name={name}
            type="color"
            value={hex}
            disabled={disabled}
            onBlur={onBlur}
            onChange={(event) => onChange?.(event.target.value)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
            {...aria}
          />
        </label>
        <span
          aria-hidden
          className="rounded-full border border-border bg-surface-muted px-3 py-1 font-mono text-xs uppercase tracking-wide text-foreground"
        >
          {hex}
        </span>
      </div>
    )
  }

  if (type === 'file') {
    return (
      <input
        id={id}
        name={name}
        type="file"
        multiple={multiple}
        accept={accept}
        disabled={disabled}
        onBlur={onBlur}
        onChange={(event) => onFilesChange?.(event.target.files)}
        className={cn(
          inputBaseClasses,
          'file:me-3 file:rounded-full file:border-0 file:bg-surface-muted file:px-3 file:py-1 file:text-xs file:font-medium file:text-foreground',
          className,
        )}
        {...aria}
      />
    )
  }

  return (
    <input
      id={id}
      name={name}
      type={type}
      value={value ?? ''}
      placeholder={placeholder}
      disabled={disabled}
      min={min}
      max={max}
      step={step}
      autoComplete={autoComplete}
      onBlur={onBlur}
      onChange={(event) => onChange?.(event.target.value)}
      className={cn(inputBaseClasses, className)}
      {...aria}
    />
  )
}
