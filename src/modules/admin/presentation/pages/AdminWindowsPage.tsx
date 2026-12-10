import { useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'

import { formatDate } from '@core/domain/date'
import { isApiError } from '@core/infrastructure/api'
import { useLanguage } from '@core/infrastructure/i18n'
import { Button } from '@core/presentation/ui/buttons/Button'
import { Dialog } from '@core/presentation/ui/feedback/Dialog'
import { useToast } from '@core/presentation/ui/feedback/Toast'
import { GenericForm } from '@core/presentation/ui/forms/GenericForm'
import type { FieldConfig } from '@core/presentation/ui/forms/GenericForm'
import { ErrorState } from '@core/presentation/ui/state/ErrorState'
import { DataTable } from '@core/presentation/ui/tables/DataTable'
import type { ColumnDef } from '@core/presentation/ui/tables/DataTable'

import type {
  AdminWindow,
  AdminWindowInput,
} from '../../domain/entities/adminOrders'
import {
  useAdminWindows,
  useCreateWindow,
  useDeleteWindow,
  useUpdateWindow,
} from '../hooks/useAdminOrders'
import { createWindowSchema } from '../schemas/adminOrderSchemas'
import type { WindowFormValues } from '../schemas/adminOrderSchemas'

export function AdminWindowsPage() {
  const { t, language } = useLanguage()
  const toast = useToast()
  const windows = useAdminWindows()
  const createWindow = useCreateWindow()
  const updateWindow = useUpdateWindow()
  const deleteWindow = useDeleteWindow()

  const [editing, setEditing] = useState<AdminWindow | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [deleting, setDeleting] = useState<AdminWindow | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const schema = useMemo(() => createWindowSchema(t), [t])
  const fields = useMemo<FieldConfig<WindowFormValues>[]>(
    () => [
      { name: 'startDate', label: t('admin.windows.fields.start'), type: 'date' },
      { name: 'endDate', label: t('admin.windows.fields.end'), type: 'date' },
      {
        name: 'capacity',
        label: t('admin.windows.fields.capacity'),
        hint: t('admin.windows.fields.capacityHint'),
      },
      { name: 'note', label: t('admin.windows.fields.note') },
      { name: 'isActive', label: t('admin.windows.fields.active'), type: 'toggle' },
    ],
    [t],
  )

  const defaults: WindowFormValues = editing
    ? {
        startDate: editing.startDate,
        endDate: editing.endDate,
        capacity: editing.capacity === null ? '' : String(editing.capacity),
        note: editing.note,
        isActive: editing.isActive,
      }
    : {
        startDate: '',
        endDate: '',
        capacity: '',
        note: '',
        isActive: true,
      }

  const submit = async (values: WindowFormValues) => {
    setFormError(null)
    const input: AdminWindowInput = {
      startDate: values.startDate,
      endDate: values.endDate,
      capacity:
        values.capacity.trim() === '' ? null : Number.parseInt(values.capacity, 10),
      isActive: values.isActive,
      note: values.note.trim(),
    }
    try {
      if (editing) {
        await updateWindow.mutateAsync({ id: editing.id, input })
        toast.success(t('admin.windows.toast.updated'))
      } else {
        await createWindow.mutateAsync(input)
        toast.success(t('admin.windows.toast.created'))
      }
      setFormOpen(false)
      setEditing(null)
    } catch (error) {
      setFormError(
        isApiError(error) && error.isValidationError
          ? (Object.values(error.fieldErrors)[0]?.[0] ?? t('admin.errors.generic'))
          : t('admin.errors.generic'),
      )
    }
  }

  const columns: ColumnDef<AdminWindow>[] = [
    {
      key: 'startDate',
      label: t('admin.windows.table.range'),
      width: 230,
      render: (row) =>
        `${formatDate(row.startDate, language)} — ${formatDate(row.endDate, language)}`,
    },
    {
      key: 'capacity',
      label: t('admin.windows.table.capacity'),
      width: 120,
      render: (row) =>
        row.capacity === null ? t('admin.windows.unlimited') : String(row.capacity),
    },
    { key: 'ordersCount', label: t('admin.windows.table.orders'), width: 100 },
    {
      key: 'remaining',
      label: t('admin.windows.table.remaining'),
      width: 110,
      render: (row) =>
        row.remaining === null
          ? t('admin.windows.unlimited')
          : String(row.remaining),
    },
    {
      key: 'isActive',
      label: t('admin.windows.table.active'),
      width: 90,
      render: (row) => (row.isActive ? t('admin.yes') : t('admin.no')),
    },
    {
      key: 'actions',
      label: t('admin.table.actions'),
      width: 120,
      align: 'end',
      render: (row) => (
        <span className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => {
              setEditing(row)
              setFormError(null)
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
      await deleteWindow.mutateAsync(deleting.id)
      toast.success(t('admin.windows.toast.deleted'))
      setDeleting(null)
    } catch {
      toast.error(t('admin.windows.errors.inUse'))
      setDeleting(null)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-foreground">
            {t('admin.windows.title')}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('admin.windows.subtitle')}
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null)
            setFormError(null)
            setFormOpen(true)
          }}
          leftIcon={<Plus aria-hidden className="size-4" />}
        >
          {t('admin.windows.new')}
        </Button>
      </div>

      <div className="mt-4">
        {windows.isError ? (
          <ErrorState
            title={t('admin.errors.loadTitle')}
            description={t('admin.errors.loadBody')}
            onRetry={() => void windows.refetch()}
          />
        ) : (
          <DataTable<AdminWindow>
            columns={columns}
            data={windows.data?.results ?? []}
            loading={windows.isPending}
            emptyMessage={t('admin.windows.empty')}
          />
        )}
      </div>

      <Dialog
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
        title={
          editing
            ? t('admin.windows.form.edit')
            : t('admin.windows.form.create')
        }
        description={t('admin.windows.form.help')}
      >
        {formError ? (
          <p
            role="alert"
            className="mb-4 rounded-xl border border-danger/25 bg-danger-soft px-3 py-2 text-sm text-danger"
          >
            {formError}
          </p>
        ) : null}
        <GenericForm<WindowFormValues>
          key={editing?.id ?? 'new'}
          schema={schema}
          fields={fields}
          defaultValues={defaults}
          onSubmit={submit}
          submitLabel={editing ? t('common.save') : t('admin.windows.form.createAction')}
          cancelLabel={t('common.cancel')}
          onCancel={() => {
            setFormOpen(false)
            setEditing(null)
          }}
        />
      </Dialog>

      <Dialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title={t('admin.windows.confirmDelete.title')}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleting(null)}>
              {t('common.cancel')}
            </Button>
            <Button
              variant="danger"
              loading={deleteWindow.isPending}
              onClick={() => void confirmDelete()}
            >
              {t('admin.delete')}
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">
          {t('admin.windows.confirmDelete.body', {
            range: deleting
              ? `${formatDate(deleting.startDate, language)} — ${formatDate(
                  deleting.endDate,
                  language,
                )}`
              : '',
          })}
        </p>
      </Dialog>
    </div>
  )
}
