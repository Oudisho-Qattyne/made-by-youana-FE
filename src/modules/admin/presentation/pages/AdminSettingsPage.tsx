import { useMemo, useState } from 'react'
import { ImagePlus, PlayCircle } from 'lucide-react'

import { isApiError } from '@core/infrastructure/api'
import { useLanguage } from '@core/infrastructure/i18n'
import { useSite } from '@core/infrastructure/site'
import { useToast } from '@core/presentation/ui/feedback/Toast'
import { GenericForm } from '@core/presentation/ui/forms/GenericForm'
import type { FieldConfig } from '@core/presentation/ui/forms/GenericForm'
import { ErrorState } from '@core/presentation/ui/state/ErrorState'
import { Skeleton } from '@core/presentation/ui/state/Skeleton'

import type { AdminSiteInput } from '../../domain/entities/adminSite'
import { useAdminSiteSettings, useUpdateAdminSite } from '../hooks/useAdminSite'
import { createSiteFormSchema } from '../schemas/adminSiteSchemas'
import type { SiteFormValues } from '../schemas/adminSiteSchemas'

const PRESETS = [
  { key: 'light', label: 'admin.site.preset.light', width: 2000, quality: 88, height: 1080, bitrate: 4000 },
  { key: 'balanced', label: 'admin.site.preset.balanced', width: 1600, quality: 80, height: 720, bitrate: 2000 },
  { key: 'strong', label: 'admin.site.preset.strong', width: 1200, quality: 70, height: 480, bitrate: 1000 },
] as const

export function AdminSettingsPage() {
  const { t } = useLanguage()
  const toast = useToast()
  const site = useAdminSiteSettings()
  const updateSite = useUpdateAdminSite()
  const { refresh } = useSite()
  const [formError, setFormError] = useState<string | null>(null)

  const schema = useMemo(() => createSiteFormSchema(t), [t])
  const fields = useMemo<FieldConfig<SiteFormValues>[]>(
    () => [
      {
        name: 'shopName',
        label: t('admin.site.fields.shopName'),
        required: true,
      },
      { name: 'tagline', label: t('admin.site.fields.tagline') },
      {
        name: 'logoFile',
        label: t('admin.site.fields.logo'),
        type: 'file',
        accept: 'image/png,image/jpeg,image/webp',
        hint: t('admin.site.fields.logoHint'),
      },
      {
        name: 'splashFile',
        label: t('admin.site.fields.splash'),
        type: 'file',
        accept: 'video/mp4,video/webm,video/quicktime',
        hint: t('admin.site.fields.splashHint'),
      },
      { name: 'announcement', label: t('admin.site.fields.announcement') },
      {
        name: 'contactEmail',
        label: t('admin.site.fields.email'),
        type: 'email',
      },
      {
        name: 'contactPhone',
        label: t('admin.site.fields.phone'),
        type: 'tel',
      },
      { name: 'instagramUrl', label: t('admin.site.fields.instagram') },
      { name: 'whatsappUrl', label: t('admin.site.fields.whatsapp') },
      {
        name: 'defaultLocale',
        label: t('admin.site.fields.locale'),
        type: 'select',
        options: [
          { value: 'en', label: 'English' },
          { value: 'ar', label: 'العربية' },
          { value: 'nl', label: 'Nederlands' },
        ],
      },
      {
        name: 'deliveryFee',
        label: t('admin.site.fields.deliveryFee'),
        type: 'number',
        step: 0.01,
        min: 0,
      },
      {
        name: 'currency',
        label: t('admin.site.fields.currency'),
        hint: t('admin.site.fields.currencyHint'),
      },
      {
        name: 'designerBasePrice',
        label: t('admin.site.fields.designerBase'),
        hint: t('admin.site.fields.designerBaseHint'),
        type: 'number',
        step: 0.01,
        min: 0,
      },
      {
        name: 'designerMinBeads',
        label: t('admin.site.fields.designerMin'),
        type: 'number',
        step: 1,
        min: 1,
        max: 60,
      },
      {
        name: 'designerMaxBeads',
        label: t('admin.site.fields.designerMax'),
        type: 'number',
        step: 1,
        min: 1,
        max: 120,
      },
      {
        name: 'isMaintenance',
        label: t('admin.site.fields.maintenance'),
        hint: t('admin.site.fields.maintenanceHint'),
        type: 'toggle',
      },
      {
        name: 'compressMedia',
        label: t('admin.site.fields.compress'),
        render: (methods) => {
          const applyPreset = (preset: (typeof PRESETS)[number]) => {
            methods.setValue('imageMaxWidth', preset.width, { shouldValidate: true })
            methods.setValue('imageQuality', preset.quality, { shouldValidate: true })
            methods.setValue('videoMaxHeight', preset.height, { shouldValidate: true })
            methods.setValue('videoBitrateKbps', preset.bitrate, {
              shouldValidate: true,
            })
          }
          return (
            <div className="w-full rounded-2xl border border-border bg-surface-muted/40 p-4">
              <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                <input
                  type="checkbox"
                  checked={methods.watch('compressMedia')}
                  onChange={(event) =>
                    methods.setValue('compressMedia', event.target.checked, {
                      shouldValidate: true,
                    })
                  }
                  className="size-4 accent-[var(--color-primary)]"
                />
                {t('admin.site.fields.compress')}
              </label>
              <p className="mt-1 text-xs text-muted-foreground">
                {t('admin.site.fields.compressHint')}
              </p>
              <p className="mt-3 text-xs font-medium text-foreground">
                {t('admin.site.preset.title')}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.key}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:border-primary"
                  >
                    {t(preset.label)}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                {t('admin.site.preset.help')}
              </p>
            </div>
          )
        },
      },
      {
        name: 'imageMaxWidth',
        label: t('admin.site.fields.imageMaxWidth'),
        hint: t('admin.site.fields.imageMaxWidthHint'),
        type: 'number',
        step: 100,
        min: 400,
        max: 4000,
      },
      {
        name: 'imageQuality',
        label: t('admin.site.fields.imageQuality'),
        type: 'number',
        step: 1,
        min: 40,
        max: 95,
      },
      {
        name: 'videoMaxHeight',
        label: t('admin.site.fields.videoHeight'),
        type: 'select',
        options: [360, 480, 720, 1080].map((value) => ({
          value: String(value),
          label: `${value}p`,
        })),
      },
      {
        name: 'videoBitrateKbps',
        label: t('admin.site.fields.videoBitrate'),
        type: 'number',
        step: 100,
        min: 500,
        max: 8000,
      },
    ],
    [t],
  )

  if (site.isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96 rounded-[var(--radius-card)]" />
      </div>
    )
  }

  if (site.isError) {
    return (
      <ErrorState
        title={t('admin.site.errors.loadTitle')}
        description={t('admin.site.errors.loadBody')}
        onRetry={() => void site.refetch()}
      />
    )
  }

  const data = site.data
  const defaults: SiteFormValues = {
    shopName: data.shopName,
    tagline: data.tagline,
    contactEmail: data.contactEmail,
    contactPhone: data.contactPhone,
    instagramUrl: data.instagramUrl,
    whatsappUrl: data.whatsappUrl,
    defaultLocale: data.defaultLocale,
    deliveryFee: data.deliveryFee,
    currency: data.currency,
    designerBasePrice: data.designerBasePrice,
    designerMinBeads: data.designerMinBeads,
    designerMaxBeads: data.designerMaxBeads,
    announcement: data.announcement,
    isMaintenance: data.isMaintenance,
    compressMedia: data.compressMedia,
    imageMaxWidth: data.imageMaxWidth,
    imageQuality: data.imageQuality,
    videoMaxHeight: data.videoMaxHeight,
    videoBitrateKbps: data.videoBitrateKbps,
    logoFile: null,
    splashFile: null,
  }

  const submit = async (values: SiteFormValues) => {
    setFormError(null)
    const input: AdminSiteInput = {
      shopName: values.shopName.trim(),
      tagline: values.tagline.trim(),
      contactEmail: values.contactEmail.trim(),
      contactPhone: values.contactPhone.trim(),
      instagramUrl: values.instagramUrl.trim(),
      whatsappUrl: values.whatsappUrl.trim(),
      defaultLocale: values.defaultLocale,
      deliveryFee: values.deliveryFee.toFixed(2),
      currency: values.currency.toUpperCase(),
      designerBasePrice: values.designerBasePrice.toFixed(2),
      designerMinBeads: values.designerMinBeads,
      designerMaxBeads: values.designerMaxBeads,
      announcement: values.announcement.trim(),
      isMaintenance: values.isMaintenance,
      compressMedia: values.compressMedia,
      imageMaxWidth: values.imageMaxWidth,
      imageQuality: values.imageQuality,
      videoMaxHeight: values.videoMaxHeight,
      videoBitrateKbps: values.videoBitrateKbps,
      logoFile: values.logoFile,
      splashFile: values.splashFile,
    }

    try {
      await updateSite.mutateAsync(input)
      await refresh()
      toast.success(t('admin.site.toast.saved'))
    } catch (error) {
      setFormError(
        isApiError(error) && error.isValidationError
          ? (Object.values(error.fieldErrors)[0]?.[0] ?? t('admin.errors.generic'))
          : t('admin.errors.generic'),
      )
    }
  }

  return (
    <div>
      <h2 className="font-display text-2xl text-foreground">
        {t('admin.site.title')}
      </h2>
      <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
        {t('admin.site.subtitle')}
      </p>

      <div className="mt-5 grid gap-4 lg:grid-cols-[0.7fr_1.3fr]">
        <aside className="h-fit rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm">
          <h3 className="font-display text-lg text-foreground">
            {t('admin.site.preview.title')}
          </h3>
          <div className="mt-3 flex items-center gap-3">
            {data.logo ? (
              <img
                src={data.logo}
                alt={t('admin.site.preview.logoAlt', { name: data.shopName })}
                className="size-16 rounded-full border border-border object-cover"
              />
            ) : (
              <span className="grid size-16 place-items-center rounded-full border border-dashed border-border bg-surface-muted text-muted-foreground">
                <ImagePlus aria-hidden className="size-5" />
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate font-display text-lg text-foreground">
                {data.shopName}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {data.tagline || t('admin.site.preview.noTagline')}
              </p>
            </div>
          </div>
          <p className="mt-4 flex items-start gap-2 text-xs text-muted-foreground">
            <PlayCircle aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
            {data.splashVideo
              ? t('admin.site.preview.splashReady')
              : t('admin.site.preview.noSplash')}
          </p>
        </aside>

        <section>
          {formError ? (
            <p
              role="alert"
              className="mb-4 rounded-xl border border-danger/25 bg-danger-soft px-3 py-2 text-sm text-danger"
            >
              {formError}
            </p>
          ) : null}

          <GenericForm<SiteFormValues>
            schema={schema}
            fields={fields}
            defaultValues={defaults}
            onSubmit={submit}
            submitLabel={t('admin.site.save')}
            cancelLabel={t('common.reset')}
            onCancel={() => void site.refetch()}
          />
        </section>
      </div>
    </div>
  )
}
