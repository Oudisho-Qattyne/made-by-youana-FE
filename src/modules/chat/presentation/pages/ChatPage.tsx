import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Send } from 'lucide-react'

import { useAuth } from '@core/infrastructure/auth'
import { useLanguage } from '@core/infrastructure/i18n'
import { Button } from '@core/presentation/ui/buttons/Button'
import { useToast } from '@core/presentation/ui/feedback/Toast'
import { ErrorState } from '@core/presentation/ui/state/ErrorState'
import { Skeleton } from '@core/presentation/ui/state/Skeleton'
import { cn } from '@core/presentation/utils/cn'

import type { ChatMessage } from '../../domain/entities/chat'
import { useChatRepository, useChatSocket, useMyChat } from '../hooks/useChat'

const LOCALES: Record<string, string> = { en: 'en-IE', ar: 'ar', nl: 'nl-NL' }

function formatTime(iso: string, language: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(LOCALES[language] ?? LOCALES.en, {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: 'short',
  }).format(date)
}

export function ChatPage() {
  const { t, language } = useLanguage()
  const { user } = useAuth()
  const toast = useToast()
  const repository = useChatRepository()
  const thread = useMyChat()

  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (thread.data) setMessages(thread.data.messages)
  }, [thread.data])

  useEffect(() => {
    if (!thread.data) return
    void repository.readMine().catch(() => undefined)
  }, [repository, thread.data])

  const merge = (incoming: ChatMessage) => {
    setMessages((current) =>
      current.some((message) => message.id === incoming.id)
        ? current
        : [...current, incoming],
    )
  }

  const { connected, send } = useChatSocket(thread.data?.id, (message) => {
    merge({ ...message, mine: message.sender.id === user?.id })
    void repository.readMine().catch(() => undefined)
  })

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [messages.length])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    setDraft('')
    if (send(text)) return

    setSending(true)
    try {
      const fresh = await repository.sendMine(text)
      setMessages(fresh.messages)
    } catch {
      toast.error(t('chat.errors.send'))
      setDraft(text)
    } finally {
      setSending(false)
    }
  }

  if (thread.isPending) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="mt-6 h-[28rem] rounded-[var(--radius-card)]" />
      </div>
    )
  }

  if (thread.isError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <ErrorState
          title={t('chat.errors.loadTitle')}
          description={t('chat.errors.loadBody')}
          onRetry={() => void thread.refetch()}
        />
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          {t('chat.eyebrow')}
        </p>
        <h1 className="mt-2 font-display text-4xl text-foreground">{t('chat.title')}</h1>
        <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
          <span
            aria-hidden
            className={cn(
              'size-2 rounded-full',
              connected ? 'bg-success' : 'bg-border',
            )}
          />
          {connected ? t('chat.online') : t('chat.connecting')}
          <span aria-hidden>·</span>
          {t('chat.subtitle')}
        </p>
      </header>

      <section className="mt-6 flex h-[30rem] flex-col rounded-[var(--radius-card)] border border-border bg-surface shadow-sm">
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {messages.length === 0 ? (
            <p className="grid h-full place-items-center px-6 text-center text-sm text-muted-foreground">
              {t('chat.empty')}
            </p>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'max-w-[85%] rounded-2xl px-3.5 py-2 text-sm',
                  message.mine
                    ? 'ms-auto bg-primary text-primary-foreground'
                    : 'bg-surface-muted text-foreground',
                )}
              >
                {!message.mine ? (
                  <p className="mb-0.5 text-[11px] font-medium opacity-70">
                    {message.sender.name}
                  </p>
                ) : null}
                <p className="whitespace-pre-line">{message.body}</p>
                <p
                  className={cn(
                    'mt-1 text-[10px]',
                    message.mine ? 'text-primary-foreground/70' : 'text-muted-foreground',
                  )}
                >
                  {formatTime(message.createdAt, language)}
                </p>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={(event) => void submit(event)}
          className="flex items-end gap-2 border-t border-border p-3"
        >
          <label className="sr-only" htmlFor="chat-input">
            {t('chat.placeholder')}
          </label>
          <textarea
            id="chat-input"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                void submit(event)
              }
            }}
            rows={1}
            maxLength={2000}
            placeholder={t('chat.placeholder')}
            className="max-h-28 min-h-11 w-full resize-none rounded-xl border border-border bg-surface px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/15"
          />
          <Button
            type="submit"
            loading={sending}
            disabled={!draft.trim()}
            leftIcon={<Send aria-hidden className="size-4" />}
          >
            {t('chat.send')}
          </Button>
        </form>
      </section>
    </div>
  )
}
