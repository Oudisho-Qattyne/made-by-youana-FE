import { useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'

import { isApiError } from '@core/infrastructure/api'
import { useLanguage } from '@core/infrastructure/i18n'
import { Button } from '@core/presentation/ui/buttons/Button'
import { Dialog } from '@core/presentation/ui/feedback/Dialog'
import { useToast } from '@core/presentation/ui/feedback/Toast'
import { GenericForm } from '@core/presentation/ui/forms/GenericForm'
import type { FieldConfig } from '@core/presentation/ui/forms/GenericForm'
import { ErrorState } from '@core/presentation/ui/state/ErrorState'
import { Skeleton } from '@core/presentation/ui/state/Skeleton'
import { DataTable } from '@core/presentation/ui/tables/DataTable'
import type { ColumnDef } from '@core/presentation/ui/tables/DataTable'

import type {
  AdminCategory,
  AdminCategoryInput,
} from '../../domain/entities/adminCatalog'
import {
  useAdminCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from '../hooks/useAdminCatalog'
import { createCategoryFormSchema } from '../schemas/adminSchemas'
import type { CategoryFormValues } from '../schemas/adminSchemas'
import { ConfirmDeleteDialog } from '../components/BeadFormDialog'

function CategoryFormDialog({
  open,
  category,
  onClose,
}: {
  open: boolean
  category: AdminCategory | null
  onClose: () => void
}) {
  const { t } = useLanguage()
  const toast = useToast()
  const createCategory = useCreateCategory()
  const updateCategory = useUpdateCategory()
  const [formError, setFormError] = useState<string | null>(null)

  const schema = useMemo(() => createCategoryFormSchema(t), [t])
  const fields = useMemo<FieldConfig<CategoryFormValues>[]>(
    () => [
      {
        name: 'nameEn',
        label: t('admin.category.fields.nameEn'),
        required: true,
      },
      { name: 'nameAr', label: t('admin.category.fields.nameAr') },
      { name: 'nameNl', label: t('admin.category.fields.nameNl') },
      {
        name: 'position',
        label: t('admin.category.fields.position'),
        type: 'number',
        step: 1,
        min: 0,
        hint: t('admin.category.fields.positionHint'),
      },
      {
        name: 'imageFile',
        label: t('admin.category.fields.image'),
        type: 'file',
        accept: 'image/png,image/jpeg,image/webp',
        hint: t('admin.category.fields.imageHint'),
      },
      { name: 'isActive', label: t('admin.category.fields.active'), type: 'toggle' },
    ],
    [t],
  )

  const defaults: CategoryFormValues = category
    ? {
        nameEn: category.names.en,
        nameAr: category.names.ar === category.names.en ? '' : category.names.ar,
        nameNl: category.names.nl === category.names.en ? '' : category.names.nl,
        position: category.position,
        isActive: category.isActive,
        imageFile: null,
      }
    : {
        nameEn: '',
        nameAr: '',
        nameNl: '',
        position: 0,
        isActive: true,
        imageFile: null,
      }

  const submit = async (values: CategoryFormValues) => {
    setFormError(null)
    const input: AdminCategoryInput = {
      nameEn: values.nameEn.trim(),
      nameAr: values.nameAr.trim(),
      nameNl: values.nameNl.trim(),
      position: values.position,
      isActive: values.isActive,
      imageFile: values.imageFile,
    }
    try {
      if (category) {
        await updateCategory.mutateAsync({ id: category.id, input })
        toast.success(t('admin.category.toast.updated'))
      } else {
        await createCategory.mutateAsync(input)
        toast.success(t('admin.category.toast.created'))
      }
      onClose()
    } catch (error) {
      setFormError(
        isApiError(error) && error.isValidationError
          ? (Object.values(error.fieldErrors)[0]?.[0] ?? t('admin.errors.generic'))
          : t('admin.errors.generic'),
      )
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={
        category
          ? t('admin.category.form.edit')
          : t('admin.category.form.create')
      }
      description={t('admin.category.form.help')}
    >
      {formError ? (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-danger/25 bg-danger-soft px-3 py-2 text-sm text-danger"
        >
          {formError}
        </p>
      ) : null}

      <GenericForm<CategoryFormValues>
        key={category?.id ?? 'new'}
        schema={schema}
        fields={fields}
        defaultValues={defaults}
        onSubmit={submit}
        submitLabel={
          category ? t('common.save') : t('admin.category.form.createAction')
        }
        cancelLabel={t('common.cancel')}
        onCancel={onClose}
      />
    </Dialog>
  )
}

export function AdminCategoriesPage() {
  const { t, language } = useLanguage()
  const toast = useToast()
  const categories = useAdminCategories()
  const deleteCategory = useDeleteCategory()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AdminCategory | null>(null)
  const [deleting, setDeleting] = useState<AdminCategory | null>(null)

  const columns: ColumnDef<AdminCategory>[] = [
    {
      key: 'name',
      label: t('admin.category.table.name'),
      width: 220,
      render: (row) => (
        <span>
          <span className="block font-medium">
            {row.names[language] || row.name}
          </span>
          {row.names[language] !== row.names.en ? (
            <span className="text-xs text-muted-foreground">{row.names.en}</span>
          ) : null}
        </span>
      ),
    },
    { key: 'slug', label: t('admin.category.table.slug'), width: 140 },
    {
      key: 'beadsCount',
      label: t('admin.category.table.beads'),
      width: 110,
    },
    { key: 'position', label: t('admin.category.table.position'), width: 100 },
    {
      key: 'isActive',
      label: t('admin.table.active'),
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
      await deleteCategory.mutateAsync(deleting.id)
      toast.success(t('admin.category.toast.deleted'))
      setDeleting(null)
    } catch {
      toast.error(t('admin.errors.generic'))
      setDeleting(null)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-foreground">
            {t('admin.category.title')}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('admin.category.subtitle')}
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null)
            setFormOpen(true)
          }}
          leftIcon={<Plus aria-hidden className="size-4" />}
        >
          {t('admin.category.new')}
        </Button>
      </div>

      <div className="mt-5">
        {categories.isPending ? (
          <Skeleton className="h-64 rounded-[var(--radius-card)]" />
        ) : categories.isError ? (
          <ErrorState
            title={t('admin.errors.loadTitle')}
            description={t('admin.errors.loadBody')}
            onRetry={() => void categories.refetch()}
          />
        ) : (
          <DataTable<AdminCategory>
            columns={columns}
            data={categories.data?.results ?? []}
            emptyMessage={t('admin.category.empty')}
          />
        )}
      </div>

      <CategoryFormDialog
        open={formOpen}
        category={editing}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
      />

      <ConfirmDeleteDialog
        open={deleting !== null}
        title={t('admin.category.deleteTitle')}
        body={t('admin.category.deleteBody', {
          name: deleting ? deleting.names[language] || deleting.name : '',
          count: deleting?.beadsCount ?? 0,
        })}
        confirmLabel={t('admin.delete')}
        busy={deleteCategory.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  )
}
