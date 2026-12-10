import { useMemo, useState } from 'react'

import { isApiError } from '@core/infrastructure/api'
import { useLanguage } from '@core/infrastructure/i18n'
import { Button } from '@core/presentation/ui/buttons/Button'
import { Dialog } from '@core/presentation/ui/feedback/Dialog'
import { useToast } from '@core/presentation/ui/feedback/Toast'
import { GenericForm } from '@core/presentation/ui/forms/GenericForm'
import type { FieldConfig } from '@core/presentation/ui/forms/GenericForm'

import type { AdminBead, AdminBeadType } from '../../domain/entities/adminCatalog'
import { useCreateBead, useUpdateBead } from '../hooks/useAdminCatalog'
import { createBeadFormSchema } from '../schemas/adminSchemas'
import type { BeadFormValues } from '../schemas/adminSchemas'

const TYPES: AdminBeadType[] = ['round', 'faceted', 'oval', 'cube', 'star', 'heart']

export function BeadFormDialog({
  open,
  onClose,
  bead,
}: {
  open: boolean
  onClose: () => void
  bead: AdminBead | null
}) {
  const { t } = useLanguage()
  const toast = useToast()
  const createBead = useCreateBead()
  const updateBead = useUpdateBead()
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const schema = useMemo(() => createBeadFormSchema(t), [t])
  const fields = useMemo<FieldConfig<BeadFormValues>[]>(
    () => [
      { name: 'name', label: t('admin.fields.name'), required: true },
      {
        name: 'beadType',
        label: t('admin.fields.beadType'),
        type: 'select',
        options: TYPES.map((type) => ({
          value: type,
          label: t(`catalog.type.${type}`),
        })),
      },
      {
        name: 'colorHex',
        label: t('admin.fields.color'),
        placeholder: '#a3502f',
        hint: t('admin.fields.colorHint'),
      },
      { name: 'sizeMm', label: t('admin.fields.size'), type: 'number', step: 0.1, min: 0.1 },
      { name: 'price', label: t('admin.fields.price'), type: 'number', step: 0.01, min: 0.01 },
      { name: 'stock', label: t('admin.fields.stock'), type: 'number', step: 1, min: 0 },
      { name: 'isActive', label: t('admin.fields.active'), type: 'toggle' },
    ],
    [t],
  )

  const defaults: BeadFormValues = bead
    ? {
        name: bead.name,
        beadType: bead.beadType,
        colorHex: bead.colorHex,
        sizeMm: bead.sizeMm,
        price: bead.price,
        stock: bead.stock,
        isActive: bead.isActive,
      }
    : {
        name: '',
        beadType: 'round',
        colorHex: '#a3502f',
        sizeMm: 8,
        price: 1,
        stock: 0,
        isActive: true,
      }

  const submit = async (values: BeadFormValues) => {
    setFormError(null)
    const input = {
      name: values.name.trim(),
      beadType: values.beadType,
      colorHex: values.colorHex.trim(),
      sizeMm: values.sizeMm,
      price: values.price.toFixed(2),
      stock: values.stock,
      isActive: values.isActive,
      imageFile,
    }

    try {
      if (bead) {
        await updateBead.mutateAsync({ id: bead.id, input })
        toast.success(t('admin.toast.beadUpdated'))
      } else {
        await createBead.mutateAsync(input)
        toast.success(t('admin.toast.beadCreated'))
      }
      onClose()
    } catch (error) {
      setFormError(
        isApiError(error) && error.isValidationError
          ? (Object.values(error.fieldErrors)[0]?.[0] ?? t('admin.errors.generic'))
          : isApiError(error) && error.isForbidden
            ? t('admin.errors.forbidden')
            : t('admin.errors.generic'),
      )
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={bead ? t('admin.beadForm.edit') : t('admin.beadForm.create')}
      description={t('admin.beadForm.help')}
    >
      {formError ? (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-danger/25 bg-danger-soft px-3 py-2 text-sm text-danger"
        >
          {formError}
        </p>
      ) : null}

      <GenericForm<BeadFormValues>
        key={bead?.id ?? 'new'}
        schema={schema}
        fields={fields}
        defaultValues={defaults}
        onSubmit={submit}
        submitLabel={bead ? t('common.save') : t('admin.beadForm.createAction')}
        cancelLabel={t('common.cancel')}
        onCancel={onClose}
      >
        <div className="rounded-2xl border border-border bg-surface-muted/40 p-4">
          <label className="text-sm font-medium text-foreground" htmlFor="bead-image">
            {t('admin.fields.image')}
          </label>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t('admin.fields.imageHint')}
          </p>
          <input
            id="bead-image"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
            className="mt-2 block w-full text-xs text-muted-foreground file:me-3 file:rounded-full file:border-0 file:bg-surface file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-foreground"
          />
          {imageFile ? (
            <p className="mt-2 text-xs text-muted-foreground">{imageFile.name}</p>
          ) : bead?.image ? (
            <img
              src={bead.image}
              alt=""
              className="mt-2 size-16 rounded-full border border-border object-cover"
            />
          ) : null}
        </div>
      </GenericForm>
    </Dialog>
  )
}

/** Small shared confirmation dialog for destructive table actions. */
export function ConfirmDeleteDialog({
  open,
  title,
  body,
  confirmLabel,
  busy = false,
  onCancel,
  onConfirm,
}: {
  open: boolean
  title: string
  body: string
  confirmLabel: string
  busy?: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  const { t } = useLanguage()
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={title}
      footer={
        <>
          <Button variant="ghost" onClick={onCancel}>
            {t('common.cancel')}
          </Button>
          <Button variant="danger" loading={busy} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
    </Dialog>
  )
}
