import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Heart, MessageCircle, Trash2 } from 'lucide-react'

import { useAuth } from '@core/infrastructure/auth'
import { useLanguage } from '@core/infrastructure/i18n'
import { Button } from '@core/presentation/ui/buttons/Button'
import { useToast } from '@core/presentation/ui/feedback/Toast'
import { EmptyState } from '@core/presentation/ui/state/EmptyState'
import { ErrorState } from '@core/presentation/ui/state/ErrorState'
import { Skeleton } from '@core/presentation/ui/state/Skeleton'
import { cn } from '@core/presentation/utils/cn'

import type { FeedComment, FeedMedia, FeedPost } from '../../domain/entities/post'
import {
  useAddComment,
  useFeedPosts,
  usePostComments,
  useRemoveComment,
  useToggleLike,
} from '../hooks/useFeed'

const LOCALES: Record<string, string> = { en: 'en-IE', ar: 'ar', nl: 'nl-NL' }

function formatDay(iso: string, language: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(LOCALES[language] ?? LOCALES.en, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function SignInNote() {
  const { t } = useLanguage()
  return (
    <p className="text-sm text-muted-foreground">
      {t('feed.signInToComment')}{' '}
      <Link
        to="/login"
        state={{ from: '/feed' }}
        className="font-medium text-primary underline-offset-4 hover:underline"
      >
        {t('designer.auth.signIn')}
      </Link>
    </p>
  )
}

function CommentComposer({
  postId,
  parentId,
  placeholder,
  submitLabel,
  onDone,
}: {
  postId: number
  parentId?: number | null
  placeholder: string
  submitLabel: string
  onDone?: () => void
}) {
  const { t } = useLanguage()
  const toast = useToast()
  const [body, setBody] = useState('')
  const addComment = useAddComment(postId)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const text = body.trim()
    if (!text) return
    try {
      await addComment.mutateAsync({ body: text, parentId: parentId ?? null })
      setBody('')
      toast.success(parentId ? t('feed.toast.replied') : t('feed.toast.commented'))
      onDone?.()
    } catch {
      toast.error(t('feed.errors.post'))
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="flex items-end gap-2">
      <label className="sr-only" htmlFor={`comment-${postId}-${parentId ?? 'root'}`}>
        {placeholder}
      </label>
      <textarea
        id={`comment-${postId}-${parentId ?? 'root'}`}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        rows={2}
        maxLength={2000}
        placeholder={placeholder}
        className="min-h-10 w-full resize-y rounded-xl border border-border bg-surface px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/15"
      />
      <Button type="submit" size="sm" loading={addComment.isPending} disabled={!body.trim()}>
        {submitLabel}
      </Button>
    </form>
  )
}

function CommentRow({
  comment,
  postId,
  onReply,
}: {
  comment: FeedComment
  postId: number
  onReply?: (commentId: number) => void
}) {
  const { t, language } = useLanguage()
  const toast = useToast()
  const remove = useRemoveComment(postId)

  const handleRemove = async () => {
    if (!window.confirm(t('feed.deleteConfirm'))) return
    try {
      await remove.mutateAsync(comment.id)
      toast.success(t('feed.toast.deleted'))
    } catch {
      toast.error(t('feed.errors.delete'))
    }
  }

  return (
    <div className="flex gap-2.5">
      <span
        aria-hidden
        className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold uppercase text-primary"
      >
        {(comment.author?.name ?? '?').charAt(0)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">
            {comment.isDeleted ? t('feed.removed') : comment.author?.name}
          </span>
          <span>{formatDay(comment.createdAt, language)}</span>
          {comment.author?.isOwner ? (
            <span className="rounded-full border border-primary/30 bg-primary-soft px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-primary">
              {t('feed.ownerBadge')}
            </span>
          ) : null}
        </p>
        {comment.isDeleted ? (
          <p className="mt-1 text-sm italic text-muted-foreground">{t('feed.removed')}</p>
        ) : (
          <p className="mt-1 whitespace-pre-line text-sm text-foreground">{comment.body}</p>
        )}
        <div className="mt-1 flex items-center gap-3 text-xs">
          {!comment.isDeleted && onReply ? (
            <button
              type="button"
              onClick={() => onReply(comment.id)}
              className="text-muted-foreground transition hover:text-primary"
            >
              {t('feed.reply')}
            </button>
          ) : null}
          {comment.canDelete ? (
            <button
              type="button"
              onClick={() => void handleRemove()}
              disabled={remove.isPending}
              className="inline-flex items-center gap-1 text-muted-foreground transition hover:text-danger disabled:opacity-50"
            >
              <Trash2 aria-hidden className="size-3" />
              {t('feed.delete')}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}

function PostComments({ post }: { post: FeedPost }) {
  const { t } = useLanguage()
  const { status } = useAuth()
  const comments = usePostComments(post.id)
  const [replyTo, setReplyTo] = useState<number | null>(null)

  return (
    <div className="border-t border-border px-5 py-4">
      {comments.isPending ? (
        <Skeleton className="h-16 rounded-xl" />
      ) : comments.isError ? (
        <p className="text-sm text-danger">{t('feed.errors.comments')}</p>
      ) : !comments.data?.length ? (
        <p className="text-sm text-muted-foreground">{t('feed.noComments')}</p>
      ) : (
        <ul className="space-y-4">
          {comments.data.map((comment) => (
            <li key={comment.id} className="space-y-3">
              <CommentRow
                comment={comment}
                postId={post.id}
                onReply={(id) => setReplyTo(replyTo === id ? null : id)}
              />
              {comment.replies.length > 0 ? (
                <ul className="ms-10 space-y-3 border-s border-border ps-4">
                  {comment.replies.map((reply) => (
                    <li key={reply.id}>
                      <CommentRow comment={reply} postId={post.id} />
                    </li>
                  ))}
                </ul>
              ) : null}
              {replyTo === comment.id ? (
                <div className="ms-10">
                  <CommentComposer
                    postId={post.id}
                    parentId={comment.id}
                    placeholder={t('feed.replyPlaceholder')}
                    submitLabel={t('feed.reply')}
                    onDone={() => setReplyTo(null)}
                  />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4">
        {status === 'authenticated' ? (
          <CommentComposer
            postId={post.id}
            placeholder={t('feed.commentPlaceholder')}
            submitLabel={t('feed.comment')}
          />
        ) : (
          <SignInNote />
        )}
      </div>
    </div>
  )
}

/** The photos and videos of one post, in the order the owner added them. */
function PostMediaGrid({ media }: { media: FeedMedia[] }) {
  const { t } = useLanguage()
  if (media.length === 0) return null

  return (
    <div className="mt-4 grid gap-2 px-5 sm:grid-cols-2">
      {media.map((item) =>
        item.kind === 'video' ? (
          <video
            key={item.id}
            src={item.url}
            controls
            playsInline
            preload="metadata"
            aria-label={t('feed.video')}
            className="w-full rounded-xl border border-border bg-black"
          />
        ) : (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className="block overflow-hidden rounded-xl border border-border"
          >
            <img
              src={item.url}
              alt=""
              loading="lazy"
              className="aspect-[4/3] w-full object-cover transition hover:scale-[1.02]"
            />
          </a>
        ),
      )}
    </div>
  )
}

function PostCard({ post }: { post: FeedPost }) {
  const { t, language } = useLanguage()
  const toast = useToast()
  const navigate = useNavigate()
  const { status } = useAuth()
  const toggleLike = useToggleLike()

  const handleLike = async () => {
    if (status !== 'authenticated') {
      navigate('/login', { state: { from: '/feed' } })
      return
    }
    try {
      const result = await toggleLike.mutateAsync(post.id)
      toast.success(result.liked ? t('feed.toast.liked') : t('feed.toast.unliked'))
    } catch {
      toast.error(t('feed.errors.like'))
    }
  }

  return (
    <article className="overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface shadow-sm">
      <div className="px-5 pt-5">
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
          {formatDay(post.createdAt, language)}
          {post.isPublished ? null : ` · ${t('admin.feed.table.draft')}`}
        </p>
        <h2 className="mt-2 font-display text-2xl text-foreground">{post.title}</h2>
        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground/90">
          {post.body}
        </p>
      </div>

      <PostMediaGrid media={post.media} />

      <div className="mt-4 flex flex-wrap items-center gap-3 px-5 pb-4 text-sm">
        <button
          type="button"
          onClick={() => void handleLike()}
          disabled={toggleLike.isPending}
          aria-pressed={post.likedByMe}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition disabled:opacity-60',
            post.likedByMe
              ? 'border-danger/30 bg-danger-soft text-danger'
              : 'border-border text-muted-foreground hover:border-danger/40 hover:text-danger',
          )}
        >
          <Heart aria-hidden className={cn('size-3.5', post.likedByMe && 'fill-current')} />
          {post.likedByMe ? t('feed.liked') : t('feed.like')} · {post.likeCount}
        </button>
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <MessageCircle aria-hidden className="size-3.5" />
          {t('feed.commentCount', { count: post.commentCount })}
        </span>
      </div>

      <PostComments post={post} />
    </article>
  )
}

export function FeedPage() {
  const { t } = useLanguage()
  const posts = useFeedPosts()

  if (posts.isPending) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="mt-6 h-48 rounded-[var(--radius-card)]" />
        <Skeleton className="mt-4 h-48 rounded-[var(--radius-card)]" />
      </div>
    )
  }

  if (posts.isError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <ErrorState
          title={t('feed.errors.loadTitle')}
          description={t('feed.errors.loadBody')}
          onRetry={() => void posts.refetch()}
        />
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          {t('feed.eyebrow')}
        </p>
        <h1 className="mt-2 font-display text-4xl text-foreground">{t('feed.title')}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t('feed.subtitle')}</p>
      </header>

      <div className="mt-8 space-y-6">
        {!posts.data?.length ? (
          <EmptyState title={t('feed.empty')} description={t('feed.emptyBody')} />
        ) : (
          posts.data.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  )
}
