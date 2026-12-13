import { useEffect, useMemo, useRef, useState } from 'react'
import { Controller } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'

import { isApiError } from '@core/infrastructure/api'
import { useLanguage } from '@core/infrastructure/i18n'
import { Button } from '@core/presentation/ui/buttons/Button'
import { Dialog } from '@core/presentation/ui/feedback/Dialog'
import { useToast } from '@core/presentation/ui/feedback/Toast'
import { GenericForm } from '@core/presentation/ui/forms/GenericForm'
import type { FieldConfig } from '@core/presentation/ui/forms/GenericForm'
import { applyServerErrors } from '@core/presentation/ui/forms/serverErrors'

import type {
  AdminBead,
  AdminCategory,
} from '../../domain/entities/adminCatalog'
import {
  useAdminCategories,
  useCreateBead,
  usePreviewBeadImage,
  useUpdateBead,
} from '../hooks/useAdminCatalog'
import { createBeadFormSchema } from '../schemas/adminSchemas'
import type { BeadFormValues } from '../schemas/adminSchemas'

function CategoryPicker({
  methods,
  categories,
}: {
  methods: UseFormReturn<BeadFormValues>
  categories: AdminCategory[]
}) {
  const { t, language } = useLanguage()
  return (
    <div className="mb-4 w-full">
      <span className="mb-1.5 block text-sm font-medium text-foreground">
        {t('admin.fields.categories')}
      </span>
      <Controller
        control={methods.control}
        name="categoryIds"
        render={({ field }) => {
          const chosen = field.value ?? []
          return (
            <>
              {categories.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  {t('admin.fields.categoriesEmpty')}
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => {
                    const active = chosen.includes(category.id)
                    return (
                      <label
                        key={category.id}
                        className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                          active
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-surface text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={active}
                          onChange={() =>
                            field.onChange(
                              active
                                ? chosen.filter((id) => id !== category.id)
                                : [...chosen, category.id],
                            )
                          }
                        />
                        {category.names[language] || category.name}
                      </label>
                    )
                  })}
                </div>
              )}
              <p className="mt-1.5 text-xs text-muted-foreground">
                {t('admin.fields.categoriesHint')}
              </p>
            </>
          )
        }}
      />
    </div>
  )
}

/** Bead form fields, so a server error lands under its own input. */
const BEAD_FIELDS = [
  'name',
  'categoryIds',
  'colorHex',
  'sizeMm',
  'price',
  'stock',
  'isActive',
] as const satisfies readonly (keyof BeadFormValues)[]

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
  const categories = useAdminCategories()
  const previewImage = usePreviewBeadImage()
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const formMethods = useRef<UseFormReturn<BeadFormValues> | null>(null)

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const pickImage = async (file: File | null) => {
    setImageError(null)
    if (!file) return
    setImageFile(null)
    setPreviewUrl(null)
    try {
      const cut = await previewImage.mutateAsync(file)
      const png = new File([cut], 'bead-cut.png', { type: 'image/png' })
      setImageFile(png)
      setPreviewUrl(URL.createObjectURL(png))
    } catch (error) {
      setImageError(
        isApiError(error) && error.isValidationError && error.message
          ? error.message
          : t('admin.image.failed'),
      )
    }
  }

  const schema = useMemo(() => createBeadFormSchema(t), [t])
  const fields = useMemo<FieldConfig<BeadFormValues>[]>(
    () => [
      { name: 'name', label: t('admin.fields.name'), required: true },
      {
        name: 'categoryIds',
        label: t('admin.fields.categories'),
        render: (methods) => (
          <CategoryPicker
            methods={methods}
            categories={categories.data?.results ?? []}
          />
        ),
      },
      {
        name: 'colorHex',
        label: t('admin.fields.color'),
        type: 'color',
        hint: t('admin.fields.colorHint'),
      },
      { name: 'sizeMm', label: t('admin.fields.size'), type: 'number', step: 0.1, min: 0.1 },
      { name: 'price', label: t('admin.fields.price'), type: 'number', step: 0.01, min: 0.01 },
      { name: 'stock', label: t('admin.fields.stock'), type: 'number', step: 1, min: 0 },
      { name: 'isActive', label: t('admin.fields.active'), type: 'toggle' },
    ],
    [t, categories.data?.results],
  )

  const defaults: BeadFormValues = bead
    ? {
        name: bead.name,
        categoryIds: bead.categories.map((category) => category.id),
        colorHex: bead.colorHex,
        sizeMm: bead.sizeMm,
        price: bead.price,
        stock: bead.stock,
        isActive: bead.isActive,
      }
    : {
        name: '',
        categoryIds: [],
        colorHex: '#c96a81',
        sizeMm: 8,
        price: 1,
        stock: 0,
        isActive: true,
      }

  const submit = async (values: BeadFormValues) => {
    setFormError(null)
    const input = {
      name: values.name.trim(),
      categoryIds: values.categoryIds,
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
      const perField = formMethods.current
        ? applyServerErrors(formMethods.current, error, BEAD_FIELDS)
        : false
      if (perField) {
        setFormError(null)
      } else if (isApiError(error) && error.isForbidden) {
        setFormError(t('admin.errors.forbidden'))
      } else {
        setFormError(
          isApiError(error) && error.isValidationError
            ? (Object.values(error.fieldErrors)[0]?.[0] ?? t('admin.errors.generic'))
            : t('admin.errors.generic'),
        )
      }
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
        onReady={(methods) => {
          formMethods.current = methods
        }}
        submitLabel={bead ? t('common.save') : t('admin.beadForm.createAction')}
        cancelLabel={t('common.cancel')}
        onCancel={onClose}
      >
        <div className="rounded-2xl border border-border bg-surface-muted/40 p-4">
          <p className="text-sm font-medium text-foreground">
            {t('admin.fields.image')}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t('admin.fields.imageHint')}
          </p>
          <p className="mt-2 rounded-xl border border-primary/25 bg-primary/5 px-3 py-2 text-xs text-foreground">
            {t('admin.image.whiteTip')}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <label className="cursor-pointer rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:border-primary">
              {t('admin.image.upload')}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0] ?? null
                  event.target.value = ''
                  void pickImage(file)
                }}
              />
            </label>
            <label className="cursor-pointer rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:border-primary">
              {t('admin.image.camera')}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0] ?? null
                  event.target.value = ''
                  void pickImage(file)
                }}
              />
            </label>
          </div>
          {previewImage.isPending ? (
            <p className="mt-3 text-xs text-muted-foreground">
              {t('admin.image.cutting')}
            </p>
          ) : null}
          {imageError ? (
            <p role="alert" className="mt-3 text-xs text-danger">
              {imageError}{' '}
              {bead?.image ? t('admin.image.keepOld') : null}
            </p>
          ) : null}
          {previewUrl ? (
            <figure className="mt-3">
              <div className="flex size-28 items-center justify-center rounded-xl border border-border bg-white">
                <img
                  src={previewUrl}
                  alt=""
                  className="max-h-24 max-w-24 object-contain"
                />
              </div>
              <figcaption className="mt-1.5 text-xs text-muted-foreground">
                {t('admin.image.cutDone')}
              </figcaption>
            </figure>
          ) : bead?.image ? (
            <figure className="mt-3">
              <img
                src={bead.image}
                alt=""
                className="size-20 rounded-xl border border-border bg-white object-contain"
              />
              <figcaption className="mt-1.5 text-xs text-muted-foreground">
                {t('admin.image.current')}
              </figcaption>
            </figure>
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
