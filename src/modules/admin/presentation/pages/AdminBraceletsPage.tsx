import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'

import { formatMoney } from '@core/domain/money'
import { useLanguage } from '@core/infrastructure/i18n'
import { Button } from '@core/presentation/ui/buttons/Button'
import { Dialog } from '@core/presentation/ui/feedback/Dialog'
import { useToast } from '@core/presentation/ui/feedback/Toast'
import { ErrorState } from '@core/presentation/ui/state/ErrorState'
import { Spinner } from '@core/presentation/ui/state/Spinner'
import { DataTable } from '@core/presentation/ui/tables/DataTable'
import type { ColumnDef } from '@core/presentation/ui/tables/DataTable'

import type { AdminBraceletSummary } from '../../domain/entities/adminCatalog'
import { ConfirmDeleteDialog } from '../components/BeadFormDialog'
import { BraceletFormDialog } from '../components/BraceletFormDialog'
import {
  useAdminBeads,
  useAdminBracelet,
  useAdminBracelets,
  useDeleteBracelet,
} from '../hooks/useAdminCatalog'

const PAGE_SIZE = 24

function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(timer)
  }, [value, delay])
  return debounced
}

export function AdminBraceletsPage() {
  const { t, language } = useLanguage()
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search)
  const bracelets = useAdminBracelets({ search: debouncedSearch, page })
  const beads = useAdminBeads({ pageSize: 200 })
  const deleteBracelet = useDeleteBracelet()

  const [creating, setCreating] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [deleting, setDeleting] = useState<AdminBraceletSummary | null>(null)
  const editing = useAdminBracelet(editingId)

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch])

  const totalPages = bracelets.data
    ? Math.max(1, Math.ceil(bracelets.data.count / PAGE_SIZE))
    : 1

  const closeForm = () => {
    setCreating(false)
    setEditingId(null)
  }

  const columns: ColumnDef<AdminBraceletSummary>[] = [
    {
      key: 'coverImage',
      label: t('admin.table.image'),
      width: 80,
      render: (row) =>
        row.coverImage ? (
          <img
            src={row.coverImage}
            alt=""
            loading="lazy"
            className="size-10 rounded-md object-cover"
          />
        ) : (
          '—'
        ),
    },
    {
      key: 'name',
      label: t('admin.table.name'),
      width: 240,
      render: (row) => (
        <span className="flex items-center gap-2">
          {row.isFeatured ? (
            <span
              aria-label={t('admin.fields.featured')}
              title={t('admin.fields.featured')}
              className="size-1.5 rounded-full bg-primary"
            />
          ) : null}
          {row.name}
        </span>
      ),
    },
    {
      key: 'price',
      label: t('admin.table.price'),
      width: 110,
      render: (row) => formatMoney(row.price, { language }),
    },
    { key: 'stock', label: t('admin.table.stock'), width: 90 },
    { key: 'beadCount', label: t('admin.table.pieces'), width: 100 },
    {
      key: 'isActive',
      label: t('admin.table.active'),
      width: 90,
      render: (row) => (row.isActive ? t('admin.yes') : t('admin.no')),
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
            onClick={() => setEditingId(row.id)}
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
      await deleteBracelet.mutateAsync(deleting.id)
      toast.success(t('admin.toast.braceletDeleted'))
    } catch {
      toast.error(t('admin.errors.generic'))
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-foreground">
            {t('admin.bracelets.title')}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('admin.bracelets.subtitle')}
          </p>
        </div>
        <Button
          onClick={() => setCreating(true)}
          leftIcon={<Plus aria-hidden className="size-4" />}
        >
          {t('admin.newBracelet')}
        </Button>
      </div>

      <div className="mt-5 max-w-sm">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t('admin.searchBracelets')}
          className="h-10 w-full rounded-full border border-border bg-surface px-4 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/15"
        />
      </div>

      <div className="mt-4">
        {bracelets.isError ? (
          <ErrorState
            title={t('admin.errors.loadTitle')}
            description={t('admin.errors.loadBody')}
            onRetry={() => void bracelets.refetch()}
          />
        ) : (
          <DataTable<AdminBraceletSummary>
            columns={columns}
            data={bracelets.data?.results ?? []}
            loading={bracelets.isPending}
            emptyMessage={t('admin.bracelets.empty')}
            pagination={{
              page,
              totalPages,
              totalItems: bracelets.data?.count ?? 0,
              onPageChange: setPage,
            }}
          />
        )}
      </div>

      {editingId !== null && editing.isPending ? (
        <Dialog
          open
          onClose={closeForm}
          title={t('admin.braceletForm.edit')}
        >
          <p className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
            <Spinner size="sm" />
            {t('common.loading')}
          </p>
        </Dialog>
      ) : (
        <BraceletFormDialog
          open={creating || editingId !== null}
          onClose={closeForm}
          bracelet={editing.data ?? null}
          beads={beads.data?.results ?? []}
        />
      )}

      <ConfirmDeleteDialog
        open={deleting !== null}
        title={t('admin.confirmDelete.braceletTitle')}
        body={t('admin.confirmDelete.braceletBody', {
          name: deleting?.name ?? '',
        })}
        confirmLabel={t('admin.delete')}
        busy={deleteBracelet.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  )
}
