import { useRef } from 'react'
import type { ReactNode } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'

import { useLanguage } from '../../../infrastructure/i18n'
import { cn } from '../../utils/cn'
import { Spinner } from '../state/Spinner'
import { Tb } from './Tb'
import { Tc } from './Tc'
import type { CellAlign } from './Tc'
import { Th } from './Th'
import { useColumnResize } from './hooks/useColumnResize'

export interface ColumnFilter {
  type?: 'text' | 'select' | 'number'
  options?: { value: string; label: string }[]
  placeholder?: string
  debounceMs?: number
}

export interface ColumnDef<T> {
  key: string
  label: string
  width?: number
  sortable?: boolean
  filterable?: boolean
  filter?: ColumnFilter
  render?: (row: T) => ReactNode
  align?: CellAlign
  className?: string
}

export interface DataTablePagination {
  page: number
  totalPages: number
  totalItems: number
  onPageChange: (page: number) => void
  itemsPerPage?: number
  onItemsPerPageChange?: (size: number) => void
  itemsPerPageOptions?: number[]
}

export interface DataTableProps<T> {
  columns: ColumnDef<T>[]
  data: T[]
  rowKey?: string
  onRowClick?: (row: T) => void
  sortColumn?: string
  sortOrder?: 'asc' | 'desc'
  onSort?: (columnKey: string) => void
  filters?: Record<string, string>
  onFilterChange?: (columnKey: string, value: string) => void
  selectable?: boolean
  selectedRows?: (string | number)[]
  onSelectionChange?: (selectedKeys: (string | number)[]) => void
  loading?: boolean
  emptyMessage?: string
  pagination?: DataTablePagination
  className?: string
}

function readCell<T>(row: T, key: string): unknown {
  return (row as Record<string, unknown>)[key]
}

function readKey<T>(row: T, key: string): string | number {
  const value = readCell(row, key)
  return typeof value === 'number' ? value : String(value ?? '')
}

function renderValue<T>(row: T, column: ColumnDef<T>): ReactNode {
  if (column.render) return column.render(row)
  const value = readCell(row, column.key)
  if (value === null || value === undefined) return '—'
  if (typeof value === 'string' || typeof value === 'number') return value
  return String(value)
}

/**
 * Resizable, sortable, filterable data table. Sorting and filtering are
 * controlled by the page; this component only reports intent.
 */
export function DataTable<T>({
  columns,
  data,
  rowKey = 'id',
  onRowClick,
  sortColumn,
  sortOrder,
  onSort,
  filters = {},
  onFilterChange,
  selectable = false,
  selectedRows = [],
  onSelectionChange,
  loading = false,
  emptyMessage,
  pagination,
  className,
}: DataTableProps<T>) {
  const { t, direction } = useLanguage()
  const initialWidths = columns.map((column) => column.width ?? 160)
  const { columnWidths, startResize, isDragging, dragJustEnded } =
    useColumnResize({ initialWidths, minWidth: 64 })
  const filterTimers = useRef<Record<string, number>>({})

  const totalWidth = columnWidths.reduce((sum, width) => sum + width, 0)
  const hasFilterRow = Boolean(onFilterChange) && columns.some((column) => column.filterable)

  const allKeys = data.map((row) => readKey(row, rowKey))
  const isAllSelected = data.length > 0 && selectedRows.length === data.length
  const isIndeterminate = selectedRows.length > 0 && selectedRows.length < data.length

  const toggleAll = (checked: boolean) => {
    onSelectionChange?.(checked ? allKeys : [])
  }

  const toggleRow = (key: string | number, checked: boolean) => {
    onSelectionChange?.(
      checked
        ? [...selectedRows, key]
        : selectedRows.filter((selected) => selected !== key),
    )
  }

  const handleSort = (column: ColumnDef<T>) => {
    if (isDragging || dragJustEnded.current) return
    if (column.sortable) onSort?.(column.key)
  }

  const handleFilter = (column: ColumnDef<T>, value: string) => {
    const debounce = column.filter?.debounceMs ?? 0
    if (!onFilterChange) return
    window.clearTimeout(filterTimers.current[column.key])
    if (debounce > 0) {
      filterTimers.current[column.key] = window.setTimeout(
        () => onFilterChange(column.key, value),
        debounce,
      )
    } else {
      onFilterChange(column.key, value)
    }
  }

  return (
    <div className={cn('space-y-4', className)}>
      <div className="overflow-auto rounded-2xl border border-border bg-surface shadow-sm">
        <div style={{ minWidth: totalWidth }}>
          <Tb>
            <thead className="sticky top-0 z-10">
              <tr>
                {selectable ? (
                  <th scope="col" className="w-10 border-b border-border bg-surface-muted/80 px-3">
                    <input
                      type="checkbox"
                      checked={isAllSelected}
                      aria-label={t('table.selectAll')}
                      ref={(element) => {
                        if (element) element.indeterminate = isIndeterminate
                      }}
                      onChange={(event) => toggleAll(event.target.checked)}
                      className="size-4 rounded border-border accent-[var(--primary)]"
                    />
                  </th>
                ) : null}

                {columns.map((column, index) => {
                  const isSorted = sortColumn === column.key
                  return (
                    <Th
                      key={column.key}
                      width={columnWidths[index] ?? column.width ?? 160}
                      align={column.align}
                      className={column.className}
                      onResizeStart={
                        index === columns.length - 1
                          ? undefined
                          : (event) => {
                              event.preventDefault()
                              event.stopPropagation()
                              startResize(
                                index,
                                event.clientX,
                                columnWidths[index] ?? column.width ?? 160,
                                direction,
                              )
                            }
                      }
                    >
                      <button
                        type="button"
                        onClick={() => handleSort(column)}
                        disabled={!column.sortable}
                        className={cn(
                          'flex items-center gap-1.5 text-start',
                          column.sortable
                            ? 'cursor-pointer transition-colors hover:text-foreground'
                            : 'cursor-default',
                        )}
                      >
                        <span>{column.label}</span>
                        {column.sortable ? (
                          isSorted ? (
                            sortOrder === 'asc' ? (
                              <ArrowUp aria-hidden className="size-3.5" />
                            ) : (
                              <ArrowDown aria-hidden className="size-3.5" />
                            )
                          ) : (
                            <ArrowUpDown aria-hidden className="size-3.5 opacity-40" />
                          )
                        ) : null}
                      </button>
                    </Th>
                  )
                })}
              </tr>

              {hasFilterRow ? (
                <tr className="bg-surface">
                  {selectable ? <td className="px-3 py-2" /> : null}
                  {columns.map((column) => (
                    <td key={`filter-${column.key}`} className="border-b border-border px-3 py-2">
                      {column.filterable ? (
                        column.filter?.type === 'select' ? (
                          <select
                            value={filters[column.key] ?? ''}
                            aria-label={column.label}
                            onChange={(event) => handleFilter(column, event.target.value)}
                            className="w-full rounded-lg border border-border bg-surface px-2 py-1 text-xs text-foreground outline-none focus:border-primary"
                          >
                            <option value="">{column.filter.placeholder ?? t('common.all')}</option>
                            {column.filter.options?.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type={column.filter?.type === 'number' ? 'number' : 'text'}
                            value={filters[column.key] ?? ''}
                            aria-label={column.label}
                            placeholder={column.filter?.placeholder ?? t('table.filterPlaceholder')}
                            onChange={(event) => handleFilter(column, event.target.value)}
                            className="w-full rounded-lg border border-border bg-surface px-2 py-1 text-xs text-foreground outline-none focus:border-primary"
                          />
                        )
                      ) : null}
                    </td>
                  ))}
                </tr>
              ) : null}
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={columns.length + (selectable ? 1 : 0)}
                    className="px-4 py-10 text-center text-sm text-muted-foreground"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Spinner size="sm" />
                      {t('table.loading')}
                    </span>
                  </td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + (selectable ? 1 : 0)}
                    className="px-4 py-10 text-center text-sm text-muted-foreground"
                  >
                    {emptyMessage ?? t('table.empty')}
                  </td>
                </tr>
              ) : (
                data.map((row, rowIndex) => {
                  const key = readKey(row, rowKey)
                  const selected = selectedRows.includes(key)
                  return (
                    <tr
                      key={key || rowIndex}
                      onClick={onRowClick ? () => onRowClick(row) : undefined}
                      className={cn(
                        'transition-colors hover:bg-surface-muted/60',
                        onRowClick && 'cursor-pointer',
                      )}
                    >
                      {selectable ? (
                        <td className="px-3" onClick={(event) => event.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={selected}
                            aria-label={`${t('table.selectAll')} — ${key}`}
                            onChange={(event) => toggleRow(key, event.target.checked)}
                            className="size-4 rounded border-border accent-[var(--primary)]"
                          />
                        </td>
                      ) : null}
                      {columns.map((column) => (
                        <Tc key={`${key}-${column.key}`} align={column.align}>
                          {renderValue(row, column)}
                        </Tc>
                      ))}
                    </tr>
                  )
                })
              )}
            </tbody>
          </Tb>
        </div>
      </div>

      {pagination ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>
              {t('table.showing')} {data.length} {t('table.of')} {pagination.totalItems}{' '}
              {t('table.records')}
            </span>
            {pagination.onItemsPerPageChange ? (
              <select
                value={pagination.itemsPerPage}
                aria-label={t('table.perPage')}
                onChange={(event) =>
                  pagination.onItemsPerPageChange?.(Number(event.target.value))
                }
                className="rounded-lg border border-border bg-surface px-2 py-1 text-xs text-foreground outline-none focus:border-primary"
              >
                {(pagination.itemsPerPageOptions ?? [10, 20, 50]).map((size) => (
                  <option key={size} value={size}>
                    {size} / {t('table.page')}
                  </option>
                ))}
              </select>
            ) : null}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => pagination.onPageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="rounded-full border border-border px-3 py-1 transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              {t('table.previous')}
            </button>
            <span className="text-muted-foreground">
              {t('table.page')} {pagination.page} {t('table.of')} {Math.max(pagination.totalPages, 1)}
            </span>
            <button
              type="button"
              onClick={() => pagination.onPageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className="rounded-full border border-border px-3 py-1 transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              {t('table.next')}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
