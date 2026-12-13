import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'

import { isApiError } from '@core/infrastructure/api'
import { formatMoney } from '@core/domain/money'
import { useLanguage } from '@core/infrastructure/i18n'
import { Button } from '@core/presentation/ui/buttons/Button'
import { useToast } from '@core/presentation/ui/feedback/Toast'
import { ErrorState } from '@core/presentation/ui/state/ErrorState'
import { DataTable } from '@core/presentation/ui/tables/DataTable'
import type { ColumnDef } from '@core/presentation/ui/tables/DataTable'

import type { AdminBead } from '../../domain/entities/adminCatalog'
import {
  BeadFormDialog,
  ConfirmDeleteDialog,
} from '../components/BeadFormDialog'
import { useAdminBeads, useDeleteBead } from '../hooks/useAdminCatalog'

const PAGE_SIZE = 24

function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(timer)
  }, [value, delay])
  return debounced
}

export function AdminBeadsPage() {
  const { t, language } = useLanguage()
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search)
  const beads = useAdminBeads({ search: debouncedSearch, page })
  const deleteBead = useDeleteBead()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AdminBead | null>(null)
  const [deleting, setDeleting] = useState<AdminBead | null>(null)

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch])

  const totalPages = beads.data
    ? Math.max(1, Math.ceil(beads.data.count / PAGE_SIZE))
    : 1

  const columns: ColumnDef<AdminBead>[] = [
    {
      key: 'image',
      label: t('admin.table.image'),
      width: 80,
      render: (row) =>
        row.image ? (
          <img
            src={row.image}
            alt=""
            loading="lazy"
            className="size-10 object-contain"
          />
        ) : (
          <span
            aria-hidden
            className="block size-10 rounded-full ring-1 ring-black/10 dark:ring-white/15"
            style={{ backgroundColor: row.colorHex }}
          />
        ),
    },
    { key: 'name', label: t('admin.table.name'), width: 220 },
    {
      key: 'categories',
      label: t('admin.table.type'),
      width: 180,
      render: (row) =>
        row.categories.length > 0
          ? row.categories
              .map((category) => category.names[language] || category.name)
              .join(', ')
          : '—',
    },
    {
      key: 'colorHex',
      label: t('admin.table.color'),
      width: 130,
      render: (row) => (
        <span className="inline-flex items-center gap-2">
          <span
            aria-hidden
            className="size-4 rounded-full ring-1 ring-black/10 dark:ring-white/15"
            style={{ backgroundColor: row.colorHex }}
          />
          <span className="font-mono text-xs">{row.colorHex}</span>
        </span>
      ),
    },
    {
      key: 'sizeMm',
      label: t('admin.table.size'),
      width: 100,
      render: (row) => `${row.sizeMm} mm`,
    },
    {
      key: 'price',
      label: t('admin.table.price'),
      width: 110,
      render: (row) => formatMoney(row.price, { language }),
    },
    { key: 'stock', label: t('admin.table.stock'), width: 90 },
    {
      key: 'isActive',
      label: t('admin.table.active'),
      width: 90,
      render: (row) =>
        row.isActive ? t('admin.yes') : t('admin.no'),
    },
    {
      key: 'actions',
      label: t('admin.table.actions'),
      width: 140,
      align: 'end',
      render: (row) => (
        <span className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => {
              setEditing(row)
              setFormOpen(true)
            }}
            aria-label={t('admin.edit')}
            title={t('admin.edit')}
            className="grid size-8 place-items-center rounded-lg border border-border text-muted-foreground transition hover:text-foreground"
          >
            <Pencil aria-hidden className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDeleting(row)}
            aria-label={t('admin.delete')}
            title={t('admin.delete')}
            className="grid size-8 place-items-center rounded-lg border border-border text-muted-foreground transition hover:text-danger"
          >
            <Trash2 aria-hidden className="size-3.5" />
          </button>
        </span>
      ),
    },
  ]

  const confirmDelete = async () => {
    if (!deleting) return
    try {
      await deleteBead.mutateAsync(deleting.id)
      toast.success(t('admin.toast.beadDeleted'))
      setDeleting(null)
    } catch (error) {
      toast.error(
        isApiError(error) && error.isValidationError
          ? t('admin.errors.beadInUse')
          : t('admin.errors.generic'),
      )
      setDeleting(null)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-foreground">
            {t('admin.beads.title')}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('admin.beads.subtitle')}
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null)
            setFormOpen(true)
          }}
          leftIcon={<Plus aria-hidden className="size-4" />}
        >
          {t('admin.newBead')}
        </Button>
      </div>

      <div className="mt-5 max-w-sm">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t('admin.searchBeads')}
          className="h-10 w-full rounded-full border border-border bg-surface px-4 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/15"
        />
      </div>

      <div className="mt-4">
        {beads.isError ? (
          <ErrorState
            title={t('admin.errors.loadTitle')}
            description={t('admin.errors.loadBody')}
            onRetry={() => void beads.refetch()}
          />
        ) : (
          <DataTable<AdminBead>
            columns={columns}
            data={beads.data?.results ?? []}
            loading={beads.isPending}
            emptyMessage={t('admin.beads.empty')}
            pagination={{
              page,
              totalPages,
              totalItems: beads.data?.count ?? 0,
              onPageChange: setPage,
            }}
          />
        )}
      </div>

      <BeadFormDialog
        open={formOpen}
        bead={editing}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
      />

      <ConfirmDeleteDialog
        open={deleting !== null}
        title={t('admin.confirmDelete.beadTitle')}
        body={t('admin.confirmDelete.beadBody', {
          name: deleting?.name ?? '',
        })}
        confirmLabel={t('admin.delete')}
        busy={deleteBead.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  )
}
