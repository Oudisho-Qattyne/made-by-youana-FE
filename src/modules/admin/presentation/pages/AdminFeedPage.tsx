import { useEffect, useMemo, useState } from 'react'
import type { UseFormReturn } from 'react-hook-form'
import { ImagePlus, Pencil, Plus, Trash2, X } from 'lucide-react'
import { z } from 'zod'

import { isApiError } from '@core/infrastructure/api'
import { useLanguage } from '@core/infrastructure/i18n'
import { Button } from '@core/presentation/ui/buttons/Button'
import { Dialog } from '@core/presentation/ui/feedback/Dialog'
import { useToast } from '@core/presentation/ui/feedback/Toast'
import { GenericForm } from '@core/presentation/ui/forms/GenericForm'
import type { FieldConfig } from '@core/presentation/ui/forms/GenericForm'
import { applyServerErrors } from '@core/presentation/ui/forms/serverErrors'
import { ErrorState } from '@core/presentation/ui/state/ErrorState'
import { Skeleton } from '@core/presentation/ui/state/Skeleton'
import { DataTable } from '@core/presentation/ui/tables/DataTable'
import type { ColumnDef } from '@core/presentation/ui/tables/DataTable'

import type { AdminFeedPost } from '../../domain/entities/adminFeed'
import {
  useAdminFeedPosts,
  useCreateFeedPost,
  useDeleteFeedPost,
  useUpdateFeedPost,
} from '../hooks/useAdminFeed'
import { ConfirmDeleteDialog } from '../components/BeadFormDialog'

interface PostFormValues {
  title: string
  body: string
  isPublished: boolean
}

const POST_FIELDS = [
  'title',
  'body',
  'isPublished',
] as const satisfies readonly (keyof PostFormValues)[]

/** How many photos and videos one post may hold. */
const MAX_MEDIA = 10

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime']

function isVideo(file: File): boolean {
  return file.type.startsWith('video/')
}

function PostFormDialog({
  open,
  post,
  onClose,
}: {
  open: boolean
  post: AdminFeedPost | null
  onClose: () => void
}) {
  const { t } = useLanguage()
  const toast = useToast()
  const createPost = useCreateFeedPost()
  const updatePost = useUpdateFeedPost()
  const [formError, setFormError] = useState<string | null>(null)
  const [files, setFiles] = useState<File[]>([])
  const [removedIds, setRemovedIds] = useState<number[]>([])
  const [mediaError, setMediaError] = useState<string | null>(null)
  const [methods, setMethods] = useState<UseFormReturn<PostFormValues> | null>(null)

  // A new dialog starts with the post's own media and no pending uploads.
  useEffect(() => {
    setFiles([])
    setRemovedIds([])
    setMediaError(null)
    setFormError(null)
  }, [open, post?.id])

  const previews = useMemo(
    () => files.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [files],
  )

  useEffect(() => {
    return () => {
      for (const preview of previews) URL.revokeObjectURL(preview.url)
    }
  }, [previews])

  const keptMedia = (post?.media ?? []).filter((item) => !removedIds.includes(item.id))

  const schema = useMemo(
    () =>
      z.object({
        title: z.string().trim().min(1, t('admin.feed.errors.title')).max(160),
        body: z.string().trim().min(1, t('admin.feed.errors.body')),
        isPublished: z.boolean(),
      }),
    [t],
  )

  const fields = useMemo<FieldConfig<PostFormValues>[]>(
    () => [
      { name: 'title', label: t('admin.feed.fields.title'), required: true },
      { name: 'body', label: t('admin.feed.fields.body'), type: 'textarea', rows: 6, required: true },
      { name: 'isPublished', label: t('admin.feed.fields.published'), type: 'toggle' },
    ],
    [t],
  )

  const addFiles = (picked: FileList | null) => {
    setMediaError(null)
    if (!picked?.length) return
    const room = MAX_MEDIA - keptMedia.length - files.length
    const accepted: File[] = []
    for (const file of Array.from(picked)) {
      const isImage = IMAGE_TYPES.includes(file.type)
      const isVid = VIDEO_TYPES.includes(file.type)
      if (!isImage && !isVid) {
        setMediaError(t('admin.feed.media.wrongType', { name: file.name }))
        continue
      }
      if (accepted.length >= room) {
        setMediaError(t('admin.feed.media.tooMany', { count: MAX_MEDIA }))
        break
      }
      accepted.push(file)
    }
    if (accepted.length) setFiles((current) => [...current, ...accepted])
  }

  const submit = async (values: PostFormValues) => {
    setFormError(null)
    const input = {
      title: values.title,
      body: values.body,
      isPublished: values.isPublished,
      mediaFiles: files,
      removeMediaIds: removedIds,
    }
    try {
      if (post) {
        await updatePost.mutateAsync({ id: post.id, input })
        toast.success(t('admin.feed.toast.updated'))
      } else {
        await createPost.mutateAsync(input)
        toast.success(t('admin.feed.toast.created'))
      }
      onClose()
    } catch (error) {
      const perField = methods && applyServerErrors(methods, error, POST_FIELDS)
      if (perField) {
        setFormError(null)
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
      title={post ? t('admin.feed.form.edit') : t('admin.feed.form.create')}
      description={t('admin.feed.form.help')}
    >
      {formError ? (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-danger/25 bg-danger-soft px-3 py-2 text-sm text-danger"
        >
          {formError}
        </p>
      ) : null}
      <GenericForm<PostFormValues>
        key={post?.id ?? 'new'}
        schema={schema}
        fields={fields}
        defaultValues={{
          title: post?.title ?? '',
          body: post?.body ?? '',
          isPublished: post?.isPublished ?? true,
        }}
        onSubmit={submit}
        onReady={setMethods}
        submitLabel={post ? t('common.save') : t('admin.feed.form.createAction')}
        cancelLabel={t('common.cancel')}
        onCancel={onClose}
      >
        <section className="rounded-2xl border border-border bg-surface-muted/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                {t('admin.feed.media.title')}
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {t('admin.feed.media.help')}
              </p>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:border-primary">
              <ImagePlus aria-hidden className="size-3.5" />
              {t('admin.feed.media.add')}
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
                className="sr-only"
                onChange={(event) => {
                  addFiles(event.target.files)
                  event.target.value = ''
                }}
              />
            </label>
          </div>

          {mediaError ? (
            <p role="alert" className="mt-2 text-xs text-danger">
              {mediaError}
            </p>
          ) : null}

          {keptMedia.length === 0 && previews.length === 0 ? (
            <p className="mt-3 text-xs text-muted-foreground">
              {t('admin.feed.media.empty')}
            </p>
          ) : (
            <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {keptMedia.map((item) => (
                <li
                  key={`saved-${item.id}`}
                  className="relative overflow-hidden rounded-xl border border-border bg-black/5"
                >
                  {item.kind === 'video' ? (
                    <video
                      src={item.url}
                      preload="metadata"
                      muted
                      className="aspect-square w-full object-cover"
                    />
                  ) : (
                    <img
                      src={item.url}
                      alt=""
                      className="aspect-square w-full object-cover"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setRemovedIds((current) => [...current, item.id])
                    }
                    aria-label={t('admin.feed.media.remove')}
                    className="absolute end-1 top-1 grid size-6 place-items-center rounded-full bg-black/60 text-white transition hover:bg-danger"
                  >
                    <X aria-hidden className="size-3.5" />
                  </button>
                </li>
              ))}
              {previews.map((preview) => (
                <li
                  key={preview.url}
                  className="relative overflow-hidden rounded-xl border border-primary/40 bg-black/5"
                >
                  {isVideo(preview.file) ? (
                    <video
                      src={preview.url}
                      preload="metadata"
                      muted
                      className="aspect-square w-full object-cover"
                    />
                  ) : (
                    <img
                      src={preview.url}
                      alt=""
                      className="aspect-square w-full object-cover"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setFiles((current) =>
                        current.filter((file) => file !== preview.file),
                      )
                    }
                    aria-label={t('admin.feed.media.removeNew')}
                    className="absolute end-1 top-1 grid size-6 place-items-center rounded-full bg-black/60 text-white transition hover:bg-danger"
                  >
                    <X aria-hidden className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </GenericForm>
    </Dialog>
  )
}

export function AdminFeedPage() {
  const { t, language } = useLanguage()
  const toast = useToast()
  const posts = useAdminFeedPosts()
  const deletePost = useDeleteFeedPost()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AdminFeedPost | null>(null)
  const [deleting, setDeleting] = useState<AdminFeedPost | null>(null)

  const locale = language === 'ar' ? 'ar' : language === 'nl' ? 'nl-NL' : 'en-IE'
  const formatDay = (iso: string) =>
    new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(iso))

  const columns: ColumnDef<AdminFeedPost>[] = [
    {
      key: 'title',
      label: t('admin.feed.table.title'),
      width: 320,
      render: (row) => (
        <span className="block max-w-[22rem] truncate font-medium">{row.title}</span>
      ),
    },
    {
      key: 'media',
      label: t('admin.feed.table.media'),
      width: 110,
      render: (row) => (
        <span className="text-xs text-muted-foreground">
          {row.media.length === 0
            ? t('admin.feed.table.noMedia')
            : t('admin.feed.table.mediaCount', { count: row.media.length })}
        </span>
      ),
    },
    {
      key: 'isPublished',
      label: t('admin.feed.table.published'),
      width: 120,
      render: (row) =>
        row.isPublished ? t('admin.feed.table.live') : t('admin.feed.table.draft'),
    },
    { key: 'likeCount', label: t('admin.feed.table.likes'), width: 90 },
    { key: 'commentCount', label: t('admin.feed.table.comments'), width: 110 },
    {
      key: 'createdAt',
      label: t('admin.feed.table.date'),
      width: 150,
      render: (row) => formatDay(row.createdAt),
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
      await deletePost.mutateAsync(deleting.id)
      toast.success(t('admin.feed.toast.deleted'))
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
          <h2 className="font-display text-2xl text-foreground">{t('admin.feed.title')}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t('admin.feed.subtitle')}</p>
        </div>
        <Button
          onClick={() => {
            setEditing(null)
            setFormOpen(true)
          }}
          leftIcon={<Plus aria-hidden className="size-4" />}
        >
          {t('admin.feed.new')}
        </Button>
      </div>

      <div className="mt-5">
        {posts.isPending ? (
          <Skeleton className="h-64 rounded-[var(--radius-card)]" />
        ) : posts.isError ? (
          <ErrorState
            title={t('admin.errors.loadTitle')}
            description={t('admin.errors.loadBody')}
            onRetry={() => void posts.refetch()}
          />
        ) : (
          <DataTable<AdminFeedPost>
            columns={columns}
            data={posts.data ?? []}
            emptyMessage={t('admin.feed.empty')}
          />
        )}
      </div>

      <PostFormDialog
        open={formOpen}
        post={editing}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
      />

      <ConfirmDeleteDialog
        open={deleting !== null}
        title={t('admin.feed.deleteTitle')}
        body={t('admin.feed.deleteBody', { title: deleting?.title ?? '' })}
        confirmLabel={t('admin.delete')}
        busy={deletePost.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  )
}
