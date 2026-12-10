import { useEffect, useMemo, useState } from 'react'
import { ImagePlus, Plus, Trash2 } from 'lucide-react'

import { isApiError } from '@core/infrastructure/api'
import { useLanguage } from '@core/infrastructure/i18n'
import { Button } from '@core/presentation/ui/buttons/Button'
import { Dialog } from '@core/presentation/ui/feedback/Dialog'
import { useToast } from '@core/presentation/ui/feedback/Toast'
import { GenericForm } from '@core/presentation/ui/forms/GenericForm'
import type { FieldConfig } from '@core/presentation/ui/forms/GenericForm'
import { Spinner } from '@core/presentation/ui/state/Spinner'

import type {
  AdminBead,
  AdminBracelet,
  CompositionInput,
} from '../../domain/entities/adminCatalog'
import { useCreateBracelet, useUpdateBracelet } from '../hooks/useAdminCatalog'
import { createBraceletFormSchema } from '../schemas/adminSchemas'
import type { BraceletFormValues } from '../schemas/adminSchemas'

export function BraceletFormDialog({
  open,
  onClose,
  bracelet,
  beads,
}: {
  open: boolean
  onClose: () => void
  bracelet: AdminBracelet | null
  beads: AdminBead[]
}) {
  const { t } = useLanguage()
  const toast = useToast()
  const createBracelet = useCreateBracelet()
  const updateBracelet = useUpdateBracelet()

  const [composition, setComposition] = useState<CompositionInput[]>([])
  const [images, setImages] = useState<File[]>([])
  const [coverImage, setCoverImage] = useState<File | null>(null)
  const [removedImages, setRemovedImages] = useState<number[]>([])
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setImages([])
    setCoverImage(null)
    setRemovedImages([])
    setFormError(null)
    setComposition(
      bracelet
        ? bracelet.composition.map((entry) => ({
            beadId: entry.bead.id,
            position: entry.position,
            quantity: entry.quantity,
          }))
        : [],
    )
  }, [open, bracelet])

  const schema = useMemo(() => createBraceletFormSchema(t), [t])
  const fields = useMemo<FieldConfig<BraceletFormValues>[]>(
    () => [
      { name: 'name', label: t('admin.fields.name'), required: true },
      {
        name: 'description',
        label: t('admin.fields.description'),
        type: 'textarea',
        rows: 4,
      },
      { name: 'price', label: t('admin.fields.price'), type: 'number', step: 0.01, min: 0.01 },
      { name: 'stock', label: t('admin.fields.stock'), type: 'number', step: 1, min: 0 },
      { name: 'ordering', label: t('admin.fields.ordering'), type: 'number', step: 1, min: 0 },
      { name: 'isFeatured', label: t('admin.fields.featured'), type: 'toggle' },
      { name: 'isActive', label: t('admin.fields.active'), type: 'toggle' },
    ],
    [t],
  )

  const defaults: BraceletFormValues = bracelet
    ? {
        name: bracelet.name,
        description: bracelet.description,
        price: bracelet.price,
        stock: bracelet.stock,
        ordering: bracelet.ordering,
        isFeatured: bracelet.isFeatured,
        isActive: bracelet.isActive,
      }
    : {
        name: '',
        description: '',
        price: 25,
        stock: 1,
        ordering: 0,
        isFeatured: false,
        isActive: true,
      }

  const addEntry = () => {
    if (beads.length === 0) return
    setComposition((current) => [
      ...current,
      {
        beadId: beads[0].id,
        position: current.length,
        quantity: 1,
      },
    ])
  }

  const submit = async (values: BraceletFormValues) => {
    setFormError(null)

    if (composition.some((entry) => !entry.beadId)) {
      setFormError(t('admin.errors.compositionBead'))
      return
    }
    const positions = composition.map((entry) => entry.position)
    if (new Set(positions).size !== positions.length) {
      setFormError(t('admin.errors.compositionPositions'))
      return
    }

    const input = {
      name: values.name.trim(),
      description: values.description.trim(),
      price: values.price.toFixed(2),
      stock: values.stock,
      ordering: values.ordering,
      isFeatured: values.isFeatured,
      isActive: values.isActive,
      coverImage,
      images,
      removeImageIds: removedImages,
      composition,
    }

    try {
      if (bracelet) {
        await updateBracelet.mutateAsync({ id: bracelet.id, input })
        toast.success(t('admin.toast.braceletUpdated'))
      } else {
        await createBracelet.mutateAsync(input)
        toast.success(t('admin.toast.braceletCreated'))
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

  const gallery = (bracelet?.images ?? []).filter(
    (image) => !removedImages.includes(image.id),
  )

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={bracelet ? t('admin.braceletForm.edit') : t('admin.braceletForm.create')}
      description={t('admin.braceletForm.help')}
    >
      {formError ? (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-danger/25 bg-danger-soft px-3 py-2 text-sm text-danger"
        >
          {formError}
        </p>
      ) : null}

      <GenericForm<BraceletFormValues>
        key={bracelet?.id ?? 'new'}
        schema={schema}
        fields={fields}
        defaultValues={defaults}
        onSubmit={submit}
        submitLabel={bracelet ? t('common.save') : t('admin.braceletForm.createAction')}
        cancelLabel={t('common.cancel')}
        onCancel={onClose}
      >
        <section className="rounded-2xl border border-border bg-surface-muted/40 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                {t('admin.composition.title')}
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {t('admin.composition.help')}
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={addEntry}
              disabled={beads.length === 0}
              leftIcon={<Plus aria-hidden className="size-3.5" />}
            >
              {t('admin.composition.add')}
            </Button>
          </div>

          {beads.length === 0 ? (
            <p className="mt-3 text-xs text-danger">{t('admin.composition.noBeads')}</p>
          ) : composition.length === 0 ? (
            <p className="mt-3 text-xs text-muted-foreground">
              {t('admin.composition.empty')}
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {composition.map((entry, index) => (
                <div
                  key={index}
                  className="grid grid-cols-[1fr_4.5rem_4.5rem_2rem] items-end gap-2"
                >
                  <label className="text-xs text-muted-foreground">
                    {t('admin.composition.bead')}
                    <select
                      value={entry.beadId}
                      onChange={(event) =>
                        setComposition((current) =>
                          current.map((item, itemIndex) =>
                            itemIndex === index
                              ? { ...item, beadId: Number(event.target.value) }
                              : item,
                          ),
                        )
                      }
                      className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-2 text-sm text-foreground outline-none focus:border-primary"
                    >
                      {beads.map((bead) => (
                        <option key={bead.id} value={bead.id}>
                          {bead.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="text-xs text-muted-foreground">
                    {t('admin.composition.position')}
                    <input
                      type="number"
                      min={0}
                      value={entry.position}
                      onChange={(event) =>
                        setComposition((current) =>
                          current.map((item, itemIndex) =>
                            itemIndex === index
                              ? { ...item, position: Number(event.target.value) }
                              : item,
                          ),
                        )
                      }
                      className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-2 text-sm outline-none focus:border-primary"
                    />
                  </label>

                  <label className="text-xs text-muted-foreground">
                    {t('admin.composition.quantity')}
                    <input
                      type="number"
                      min={1}
                      value={entry.quantity}
                      onChange={(event) =>
                        setComposition((current) =>
                          current.map((item, itemIndex) =>
                            itemIndex === index
                              ? { ...item, quantity: Number(event.target.value) }
                              : item,
                          ),
                        )
                      }
                      className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-2 text-sm outline-none focus:border-primary"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      setComposition((current) =>
                        current.filter((_, itemIndex) => itemIndex !== index),
                      )
                    }
                    aria-label={t('admin.composition.remove')}
                    className="grid size-9 place-items-center rounded-lg border border-border text-muted-foreground transition hover:text-danger"
                  >
                    <Trash2 aria-hidden className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-surface-muted/40 p-4">
          <h3 className="text-sm font-semibold text-foreground">
            {t('admin.images.title')}
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t('admin.images.help')}
          </p>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-xs text-muted-foreground">
              {t('admin.images.cover')}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(event) =>
                  setCoverImage(event.target.files?.[0] ?? null)
                }
                className="mt-1 block w-full text-xs file:me-2 file:rounded-full file:border-0 file:bg-surface file:px-2.5 file:py-1 file:text-xs file:text-foreground"
              />
            </label>

            <label className="text-xs text-muted-foreground">
              {t('admin.images.gallery')}
              <input
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp"
                onChange={(event) =>
                  setImages(Array.from(event.target.files ?? []))
                }
                className="mt-1 block w-full text-xs file:me-2 file:rounded-full file:border-0 file:bg-surface file:px-2.5 file:py-1 file:text-xs file:text-foreground"
              />
            </label>
          </div>

          {images.length > 0 ? (
            <p className="mt-2 text-xs text-muted-foreground">
              {t('admin.images.selected', { count: images.length })}
            </p>
          ) : null}

          {bracelet ? (
            gallery.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {gallery.map((image) => (
                  <div key={image.id} className="relative">
                    <img
                      src={image.image}
                      alt=""
                      className="size-16 rounded-xl border border-border object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setRemovedImages((current) => [...current, image.id])
                      }
                      aria-label={t('admin.images.remove')}
                      className="absolute -end-1 -top-1 grid size-5 place-items-center rounded-full bg-danger text-white shadow"
                    >
                      <Trash2 aria-hidden className="size-3" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                <ImagePlus aria-hidden className="size-3.5" />
                {t('admin.images.none')}
              </p>
            )
          ) : null}
        </section>
      </GenericForm>

      {createBracelet.isPending || updateBracelet.isPending ? (
        <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <Spinner size="sm" />
          {t('admin.saving')}
        </p>
      ) : null}
    </Dialog>
  )
}
