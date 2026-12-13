import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Mail, MapPin, Phone, Send } from 'lucide-react'

import { formatMoney } from '@core/domain/money'
import { useLanguage } from '@core/infrastructure/i18n'
import { Button } from '@core/presentation/ui/buttons/Button'
import { useToast } from '@core/presentation/ui/feedback/Toast'
import { EmptyState } from '@core/presentation/ui/state/EmptyState'
import { Skeleton } from '@core/presentation/ui/state/Skeleton'
import { cn } from '@core/presentation/utils/cn'

import type { AdminChatMessage } from '../../domain/entities/adminChat'
import {
  useAdminChatConversations,
  useAdminChatProfile,
  useAdminChatRepository,
  useAdminChatSocket,
  useAdminChatThread,
} from '../hooks/useAdminChat'

const LOCALES: Record<string, string> = { en: 'en-IE', ar: 'ar', nl: 'nl-NL' }

function formatTime(iso: string, language: string, withDate = false): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(LOCALES[language] ?? LOCALES.en, {
    ...(withDate ? { day: '2-digit', month: 'short' } : {}),
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function AdminChatPage() {
  const { t, language } = useLanguage()
  const toast = useToast()
  const repository = useAdminChatRepository()
  const conversations = useAdminChatConversations()

  const [selected, setSelected] = useState<number | null>(null)
  const [messages, setMessages] = useState<AdminChatMessage[]>([])
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  const thread = useAdminChatThread(selected ?? undefined)
  const profile = useAdminChatProfile(selected ?? undefined)

  useEffect(() => {
    if (selected !== null || !conversations.data?.length) return
    setSelected(conversations.data[0].id)
  }, [conversations.data, selected])

  useEffect(() => {
    if (thread.data) setMessages(thread.data.messages)
  }, [thread.data])

  useEffect(() => {
    if (selected === null) return
    void repository.read(selected).catch(() => undefined)
  }, [repository, selected])

  const { connected, send } = useAdminChatSocket(selected ?? undefined, (message) => {
    setMessages((current) =>
      current.some((entry) => entry.id === message.id)
        ? current
        : [...current, message],
    )
    if (selected !== null) void repository.read(selected).catch(() => undefined)
  })

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [messages.length])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text || selected === null) return
    setDraft('')
    if (send(text)) return
    setSending(true)
    try {
      const fresh = await repository.send(selected, text)
      setMessages(fresh.messages)
    } catch {
      toast.error(t('chat.errors.send'))
      setDraft(text)
    } finally {
      setSending(false)
    }
  }

  const current = conversations.data?.find((entry) => entry.id === selected)
  const money = (amount: number) => formatMoney(amount, { language })

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-foreground">{t('admin.chat.title')}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t('admin.chat.subtitle')}</p>
        </div>
        <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
          <span
            aria-hidden
            className={cn('size-2 rounded-full', connected ? 'bg-success' : 'bg-border')}
          />
          {connected ? t('chat.online') : t('chat.connecting')}
        </span>
      </div>

      {conversations.isPending ? (
        <Skeleton className="mt-5 h-[28rem] rounded-[var(--radius-card)]" />
      ) : !conversations.data?.length ? (
        <div className="mt-5">
          <EmptyState
            title={t('admin.chat.empty')}
            description={t('admin.chat.emptyBody')}
          />
        </div>
      ) : (
        <div className="mt-5 grid gap-4 lg:grid-cols-[240px_1fr] xl:grid-cols-[240px_1fr_300px]">
          <aside className="max-h-[32rem] overflow-y-auto rounded-[var(--radius-card)] border border-border bg-surface">
            <ul className="divide-y divide-border">
              {conversations.data.map((conversation) => (
                <li key={conversation.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(conversation.id)}
                    className={cn(
                      'flex w-full flex-col gap-0.5 px-3 py-2.5 text-start transition',
                      selected === conversation.id
                        ? 'bg-primary-soft/60'
                        : 'hover:bg-surface-muted/60',
                    )}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium text-foreground">
                        {conversation.customer.name}
                      </span>
                      {conversation.unread > 0 ? (
                        <span className="min-w-4 rounded-full bg-primary px-1.5 text-center text-[10px] font-semibold leading-4 text-primary-foreground">
                          {conversation.unread}
                        </span>
                      ) : null}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {conversation.lastMessage?.body ?? t('admin.chat.noMessages')}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <section className="flex h-[32rem] flex-col rounded-[var(--radius-card)] border border-border bg-surface shadow-sm">
            <header className="border-b border-border px-4 py-2.5">
              <p className="text-sm font-medium text-foreground">
                {current?.customer.name ?? t('admin.chat.pick')}
              </p>
              {current ? (
                <p className="text-xs text-muted-foreground">{current.customer.email}</p>
              ) : null}
            </header>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.length === 0 ? (
                <p className="grid h-full place-items-center text-sm text-muted-foreground">
                  {t('admin.chat.noMessages')}
                </p>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      'max-w-[85%] rounded-2xl px-3.5 py-2 text-sm',
                      message.sender.isOwner
                        ? 'ms-auto bg-primary text-primary-foreground'
                        : 'bg-surface-muted text-foreground',
                    )}
                  >
                    <p className="whitespace-pre-line">{message.body}</p>
                    <p
                      className={cn(
                        'mt-1 text-[10px]',
                        message.sender.isOwner
                          ? 'text-primary-foreground/70'
                          : 'text-muted-foreground',
                      )}
                    >
                      {formatTime(message.createdAt, language, true)}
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
              <label className="sr-only" htmlFor="admin-chat-input">
                {t('admin.chat.placeholder')}
              </label>
              <textarea
                id="admin-chat-input"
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
                placeholder={t('admin.chat.placeholder')}
                className="max-h-28 min-h-11 w-full resize-none rounded-xl border border-border bg-surface px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/15"
              />
              <Button
                type="submit"
                loading={sending}
                disabled={!draft.trim() || selected === null}
                leftIcon={<Send aria-hidden className="size-4" />}
              >
                {t('chat.send')}
              </Button>
            </form>
          </section>

          <aside className="rounded-[var(--radius-card)] border border-border bg-surface p-4 xl:max-h-[32rem] xl:overflow-y-auto">
            <h3 className="font-display text-lg text-foreground">
              {t('admin.chat.profile.title')}
            </h3>
            {profile.isPending ? (
              <Skeleton className="mt-3 h-24 rounded-xl" />
            ) : !profile.data ? null : (
              <div className="mt-2 space-y-3 text-sm">
                <p className="font-medium text-foreground">{profile.data.customer.name}</p>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Mail aria-hidden className="size-3.5" />
                  {profile.data.customer.email}
                </p>
                {profile.data.customer.phone ? (
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Phone aria-hidden className="size-3.5" />
                    {profile.data.customer.phone}
                  </p>
                ) : null}

                {profile.data.addresses.length > 0 ? (
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {t('admin.chat.profile.address')}
                    </p>
                    <ul className="mt-1 space-y-1 text-xs text-muted-foreground">
                      {profile.data.addresses.map((address) => (
                        <li key={address.id} className="flex gap-1.5">
                          <MapPin aria-hidden className="mt-0.5 size-3 shrink-0" />
                          <span>
                            {address.street}, {address.postalCode} {address.city}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {t('admin.chat.profile.orders', {
                      count: profile.data.orders.length,
                    })}
                  </p>
                  {profile.data.orders.length === 0 ? (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {t('admin.chat.profile.noOrders')}
                    </p>
                  ) : (
                    <ul className="mt-1 space-y-2">
                      {profile.data.orders.map((order) => (
                        <li
                          key={order.number}
                          className="rounded-xl border border-border px-2.5 py-2 text-xs"
                        >
                          <span className="flex items-center justify-between gap-2">
                            <span className="font-medium text-foreground">
                              {order.number}
                            </span>
                            <span>{money(order.total)}</span>
                          </span>
                          <span className="mt-0.5 block text-muted-foreground">
                            {order.statusDisplay} ·{' '}
                            {formatTime(order.createdAt, language, true)}
                          </span>
                          <span className="mt-0.5 block truncate text-muted-foreground">
                            {order.itemNames.join(', ')}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}
