import { useEffect, useMemo, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, RotateCcw, Save, Search, Trash2 } from 'lucide-react'

import { formatMoney } from '@core/domain/money'
import { isApiError } from '@core/infrastructure/api'
import { useAuth } from '@core/infrastructure/auth'
import { useLanguage } from '@core/infrastructure/i18n'
import { Button } from '@core/presentation/ui/buttons/Button'
import { useToast } from '@core/presentation/ui/feedback/Toast'
import { EmptyState } from '@core/presentation/ui/state/EmptyState'
import { ErrorState } from '@core/presentation/ui/state/ErrorState'
import { Skeleton } from '@core/presentation/ui/state/Skeleton'
import { cn } from '@core/presentation/utils/cn'

import {
  categoryLabel,
  type DesignerBead,
  type DesignerCategory,
  type RingBead,
} from '../../domain/entities/design'
import { BraceletRing } from '../components/BraceletRing'
import { insideRect, slotAtPoint } from '../components/ringGeometry'
import {
  useDeleteDesign,
  useDesignerBeads,
  useDesignerSettings,
  useMyDesigns,
  useSaveDesign,
} from '../hooks/useDesigner'

type Drag =
  | { kind: 'new'; bead: DesignerBead; key: number }
  | { kind: 'move'; index: number; key: number }

function describeError(error: unknown, fallback: string): string {
  if (!isApiError(error)) return fallback
  const field = Object.values(error.fieldErrors)[0]?.[0]
  return field ?? error.message ?? fallback
}

export function DesignerPage() {
  const { t, language } = useLanguage()
  const { status } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()

  const settingsQuery = useDesignerSettings()
  const beadsQuery = useDesignerBeads()
  const designsQuery = useMyDesigns(status === 'authenticated')
  const saveDesign = useSaveDesign()
  const deleteDesign = useDeleteDesign()

  const [ring, setRing] = useState<RingBead[]>([])
  const [designId, setDesignId] = useState<number | undefined>(undefined)
  const [designName, setDesignName] = useState('')
  const [savedSignature, setSavedSignature] = useState('')
  const [search, setSearch] = useState('')
  const [categorySlug, setCategorySlug] = useState<string | null>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [pointer, setPointer] = useState({ x: 0, y: 0 })
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)
  const [overBin, setOverBin] = useState(false)

  const ringRef = useRef<HTMLDivElement>(null)
  const binRef = useRef<HTMLDivElement>(null)
  const pressRef = useRef<{ x: number; y: number; moved: boolean } | null>(null)
  const keyRef = useRef(1)
  const detachRef = useRef<(() => void) | null>(null)

  const minBeads = settingsQuery.data?.minBeads ?? 8
  const maxBeads = settingsQuery.data?.maxBeads ?? 24
  const basePrice = settingsQuery.data?.basePrice ?? 0
  const beadsPrice = ring.reduce((sum, entry) => sum + entry.bead.price, 0)
  const totalPrice = basePrice + beadsPrice
  const signature = `${designName.trim()}|${ring.map((entry) => entry.bead.id).join(',')}`
  const dirty = signature !== savedSignature

  const money = (amount: number) => formatMoney(amount, { language })

  const beads = useMemo(() => beadsQuery.data ?? [], [beadsQuery.data])

  const categories = useMemo(() => {
    const found = new Map<string, DesignerCategory>()
    for (const bead of beads) {
      for (const category of bead.categories) {
        if (!found.has(category.slug)) found.set(category.slug, category)
      }
    }
    return [...found.values()].sort((a, b) => a.name.localeCompare(b.name))
  }, [beads])

  const shownBeads = useMemo(() => {
    const needle = search.trim().toLowerCase()
    return beads.filter((bead) => {
      if (categorySlug && !bead.categories.some((entry) => entry.slug === categorySlug)) {
        return false
      }
      if (!needle) return true
      return bead.name.toLowerCase().includes(needle)
    })
  }, [beads, categorySlug, search])

  const nextKey = () => {
    keyRef.current += 1
    return keyRef.current
  }

  /** The ring's bead sizes, for the drop position. */
  const ringSizes = () => ring.map((entry) => entry.bead.sizeMm)

  const addBead = (bead: DesignerBead, at?: number) => {
    if (bead.stock < 1) {
      toast.error(t('designer.errors.outOfStock', { name: bead.name }))
      return
    }
    if (ring.length >= maxBeads) {
      toast.error(t('designer.errors.full', { count: maxBeads }))
      return
    }
    const entry: RingBead = { key: nextKey(), bead }
    setRing((current) => {
      const next = [...current]
      const index = at === undefined ? next.length : Math.min(Math.max(at, 0), next.length)
      next.splice(index, 0, entry)
      return next
    })
  }

  // Listeners attach in the same event as the press, so a quick tap cannot
  // get lost between a state update and a later effect.
  const beginDrag = (next: Drag, clientX: number, clientY: number) => {
    detachRef.current?.()
    pressRef.current = { x: clientX, y: clientY, moved: false }
    setPointer({ x: clientX, y: clientY })
    setDrag(next)
    setHoverIndex(next.kind === 'move' ? next.index : null)

    const onMove = (event: globalThis.PointerEvent) => {
      const press = pressRef.current
      if (
        press &&
        (Math.abs(event.clientX - press.x) > 6 || Math.abs(event.clientY - press.y) > 6)
      ) {
        press.moved = true
      }
      setPointer({ x: event.clientX, y: event.clientY })

      const binRect = binRef.current?.getBoundingClientRect()
      setOverBin(
        Boolean(binRect) && insideRect(binRect as DOMRect, event.clientX, event.clientY),
      )

      const rect = ringRef.current?.getBoundingClientRect()
      setHoverIndex(
        rect && insideRect(rect, event.clientX, event.clientY)
          ? Math.min(
              slotAtPoint(event.clientX, event.clientY, rect, ringSizes()),
              Math.max(ring.length - 1, 0),
            )
          : null,
      )
    }

    const finish = (event: globalThis.PointerEvent, cancelled: boolean) => {
      detach()
      const binRect = binRef.current?.getBoundingClientRect()
      const overTrash =
        Boolean(binRect) && insideRect(binRect as DOMRect, event.clientX, event.clientY)
      const rect = ringRef.current?.getBoundingClientRect()
      const onRing = Boolean(rect) && insideRect(rect as DOMRect, event.clientX, event.clientY)
      const moved = pressRef.current?.moved ?? true

      setDrag(null)
      setHoverIndex(null)
      setOverBin(false)
      pressRef.current = null
      if (cancelled) return

      if (next.kind === 'move') {
        if (overTrash) {
          setRing((current) => current.filter((_, index) => index !== next.index))
          return
        }
        if (!rect || !moved) return
        const target = slotAtPoint(event.clientX, event.clientY, rect, ringSizes())
        setRing((current) => {
          const updated = [...current]
          const [entry] = updated.splice(next.index, 1)
          if (!entry) return current
          updated.splice(Math.min(Math.max(target, 0), updated.length), 0, entry)
          return updated
        })
        return
      }

      if (overTrash) return
      if (!moved) {
        addBead(next.bead)
        return
      }
      if (onRing && rect) {
        addBead(next.bead, slotAtPoint(event.clientX, event.clientY, rect, ringSizes()))
      }
    }

    const onUp = (event: globalThis.PointerEvent) => finish(event, false)
    const onCancel = (event: globalThis.PointerEvent) => finish(event, true)

    function detach() {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onCancel)
      detachRef.current = null
    }

    detachRef.current = detach
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onCancel)
  }

  const handleRingPointerDown = (index: number, event: PointerEvent<HTMLDivElement>) => {
    const entry = ring[index]
    if (!entry) return
    event.preventDefault()
    beginDrag({ kind: 'move', index, key: entry.key }, event.clientX, event.clientY)
  }

  const handleSidebarPointerDown = (
    bead: DesignerBead,
    event: PointerEvent<HTMLDivElement>,
  ) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    beginDrag({ kind: 'new', bead, key: nextKey() }, event.clientX, event.clientY)
  }

  useEffect(() => () => detachRef.current?.(), [])

  const reset = () => {
    setRing([])
    setDesignId(undefined)
    setDesignName('')
    setSavedSignature('')
  }

  const save = async (): Promise<number | null> => {
    if (status !== 'authenticated') {
      navigate('/login', { state: { from: '/designer' } })
      return null
    }
    if (ring.length < minBeads) {
      toast.error(t('designer.errors.min', { count: minBeads }))
      return null
    }
    try {
      const saved = await saveDesign.mutateAsync({
        id: designId,
        name: designName.trim() || t('designer.defaultName'),
        beadIds: ring.map((entry) => entry.bead.id),
      })
      setDesignId(saved.id)
      setDesignName(saved.name)
      setSavedSignature(`${saved.name.trim()}|${saved.beadIds.join(',')}`)
      toast.success(t('designer.toast.saved'))
      return saved.id
    } catch (error) {
      toast.error(describeError(error, t('designer.errors.save')))
      return null
    }
  }

  const order = async () => {
    if (status !== 'authenticated') {
      navigate('/login', { state: { from: '/designer' } })
      return
    }
    const id = dirty ? await save() : designId
    if (!id) return
    navigate(`/checkout?design=${id}`)
  }

  const loadDesign = (id: number) => {
    const design = designsQuery.data?.find((entry) => entry.id === id)
    if (!design) return
    setRing(design.beads.map((bead) => ({ key: nextKey(), bead })))
    setDesignId(design.id)
    setDesignName(design.name)
    setSavedSignature(`${design.name.trim()}|${design.beadIds.join(',')}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const removeDesign = async (id: number, name: string) => {
    if (!window.confirm(t('designer.deleteConfirm', { name }))) return
    try {
      await deleteDesign.mutateAsync(id)
      toast.success(t('designer.toast.deleted'))
      if (designId === id) reset()
    } catch (error) {
      toast.error(describeError(error, t('designer.errors.save')))
    }
  }

  if (settingsQuery.isPending || beadsQuery.isPending) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <Skeleton className="h-8 w-56" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[300px_1fr]">
          <Skeleton className="h-[420px] rounded-[var(--radius-card)]" />
          <Skeleton className="h-[420px] rounded-[var(--radius-card)]" />
        </div>
      </div>
    )
  }

  if (settingsQuery.isError || beadsQuery.isError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <ErrorState
          title={t('designer.errors.loadTitle')}
          description={t('designer.errors.loadBody')}
          onRetry={() => {
            void settingsQuery.refetch()
            void beadsQuery.refetch()
          }}
        />
      </div>
    )
  }

  const dragBead =
    drag?.kind === 'new'
      ? drag.bead
      : drag?.kind === 'move'
        ? ring[drag.index]?.bead
        : undefined

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          {t('designer.eyebrow')}
        </p>
        <h1 className="mt-2 font-display text-4xl text-foreground">
          {t('designer.title')}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{t('designer.subtitle')}</p>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[300px_1fr]">
        <aside className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-border bg-surface p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg text-foreground">
              {t('designer.sidebar.title')}
            </h2>
            <span className="text-xs text-muted-foreground">
              {t('designer.count', { count: ring.length, max: maxBeads })}
            </span>
          </div>

          <label className="relative block">
            <span className="sr-only">{t('designer.sidebar.search')}</span>
            <Search
              aria-hidden
              className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t('designer.sidebar.search')}
              className="h-10 w-full rounded-full border border-border bg-surface ps-9 pe-3 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/15"
            />
          </label>

          {categories.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setCategorySlug(null)}
                className={cn(
                  'rounded-full border px-2.5 py-1 text-xs transition',
                  categorySlug === null
                    ? 'border-primary bg-primary-soft text-primary'
                    : 'border-border bg-surface text-muted-foreground hover:text-foreground',
                )}
              >
                {t('designer.sidebar.all')}
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setCategorySlug(category.slug)}
                  className={cn(
                    'rounded-full border px-2.5 py-1 text-xs transition',
                    categorySlug === category.slug
                      ? 'border-primary bg-primary-soft text-primary'
                      : 'border-border bg-surface text-muted-foreground hover:text-foreground',
                  )}
                >
                  {categoryLabel(category, language)}
                </button>
              ))}
            </div>
          ) : null}

          <div className="max-h-[26rem] overflow-y-auto pe-1 lg:max-h-[30rem]">
            {shownBeads.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                {t('designer.sidebar.empty')}
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-2">
                {shownBeads.map((bead) => {
                  const soldOut = bead.stock < 1
                  return (
                  <div
                    key={bead.id}
                    role="button"
                    tabIndex={0}
                    aria-label={
                      soldOut
                        ? t('designer.sidebar.outOfStock', { name: bead.name })
                        : t('designer.sidebar.add', { name: bead.name })
                    }
                    aria-disabled={soldOut}
                    onPointerDown={
                      soldOut
                        ? undefined
                        : (event) => handleSidebarPointerDown(bead, event)
                    }
                    onClick={() => {
                      if (soldOut) {
                        toast.error(t('designer.errors.outOfStock', { name: bead.name }))
                      }
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        addBead(bead)
                      }
                    }}
                    className={cn(
                      'touch-none rounded-xl border border-border bg-surface p-2 text-center transition',
                      soldOut
                        ? 'cursor-not-allowed opacity-55'
                        : 'cursor-grab hover:border-primary/50 hover:bg-primary-soft/30 active:cursor-grabbing',
                    )}
                  >
                    <span className="grid h-14 place-items-center">
                      {bead.image ? (
                        <img
                          src={bead.image}
                          alt=""
                          draggable={false}
                          className="max-h-14 max-w-full object-contain"
                        />
                      ) : (
                        <span
                          aria-hidden
                          className="rounded-full border border-black/15"
                          style={{
                            backgroundColor: bead.colorHex,
                            // The sidebar dot follows the real bead size.
                            width: `${Math.min(30, Math.max(10, bead.sizeMm * 2.2))}px`,
                            height: `${Math.min(30, Math.max(10, bead.sizeMm * 2.2))}px`,
                          }}
                        />
                      )}
                    </span>
                    <span className="mt-1 block truncate text-[11px] font-medium text-foreground">
                      {bead.name}
                    </span>
                    <span className="block text-[11px] text-muted-foreground">
                      {bead.sizeMm} mm · {money(bead.price)}
                    </span>
                    {soldOut ? (
                      <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-wide text-danger">
                        {t('designer.sidebar.soldOut')}
                      </span>
                    ) : null}
                  </div>
                  )
                })}
              </div>
            )}
          </div>
        </aside>

        <section className="rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">{t('designer.ring.hint')}</p>
            <Button
              size="sm"
              variant="ghost"
              onClick={reset}
              leftIcon={<RotateCcw aria-hidden className="size-3.5" />}
            >
              {t('designer.action.clear')}
            </Button>
          </div>

          <BraceletRing
            beads={ring}
            hoverIndex={hoverIndex}
            draggingKey={drag?.key ?? null}
            emptyHint={t('designer.ring.empty')}
            containerRef={ringRef}
            onBeadPointerDown={handleRingPointerDown}
          />

          <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <div>
              <label
                htmlFor="design-name"
                className="text-xs font-medium uppercase tracking-wide text-muted-foreground"
              >
                {t('designer.name.label')}
              </label>
              <input
                id="design-name"
                value={designName}
                onChange={(event) => setDesignName(event.target.value)}
                maxLength={160}
                placeholder={t('designer.name.placeholder')}
                className="mt-1 h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/15"
              />
            </div>
            <div
              ref={binRef}
              aria-label={t('designer.bin.title')}
              className={cn(
                'flex h-20 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 text-xs transition sm:w-auto',
                overBin && drag
                  ? 'border-danger bg-danger-soft text-danger'
                  : 'border-border text-muted-foreground',
              )}
            >
              <Trash2 aria-hidden className="size-4" />
              <span>
                {drag ? t('designer.bin.active') : t('designer.bin.hint')}
              </span>
            </div>
          </div>

          <dl className="mt-5 space-y-1.5 border-t border-border pt-4 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">{t('designer.summary.beads')}</dt>
              <dd>{money(beadsPrice)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">{t('designer.summary.base')}</dt>
              <dd>{money(basePrice)}</dd>
            </div>
            <div className="flex justify-between gap-3 font-display text-lg text-foreground">
              <dt>{t('designer.summary.total')}</dt>
              <dd>{money(totalPrice)}</dd>
            </div>
          </dl>

          {ring.length < minBeads ? (
            <p className="mt-1 text-xs text-muted-foreground">
              {t('designer.hint.min', { count: minBeads })}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button
              onClick={() => void save()}
              loading={saveDesign.isPending}
              leftIcon={<Save aria-hidden className="size-4" />}
            >
              {t('designer.action.save')}
            </Button>
            <Button
              variant="outline"
              onClick={() => void order()}
              rightIcon={<ArrowRight aria-hidden className="size-4" />}
            >
              {t('designer.action.order')}
            </Button>
            {status !== 'authenticated' ? (
              <p className="text-xs text-muted-foreground">
                {t('designer.auth.saveFirst')}{' '}
                <Link
                  to="/login"
                  state={{ from: '/designer' }}
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  {t('designer.auth.signIn')}
                </Link>
              </p>
            ) : null}
          </div>
        </section>
      </div>

      {status === 'authenticated' ? (
        <section className="mt-10">
          <h2 className="font-display text-2xl text-foreground">
            {t('designer.designs.title')}
          </h2>
          {designsQuery.isPending ? (
            <Skeleton className="mt-3 h-24 rounded-[var(--radius-card)]" />
          ) : !designsQuery.data?.length ? (
            <div className="mt-3">
              <EmptyState
                title={t('designer.designs.empty')}
                description={t('designer.designs.emptyBody')}
              />
            </div>
          ) : (
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {designsQuery.data.map((design) => (
                <li
                  key={design.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{design.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {t('designer.count', {
                        count: design.beadCount,
                        max: maxBeads,
                      })}{' '}
                      · {money(design.totalPrice)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button size="sm" variant="outline" onClick={() => loadDesign(design.id)}>
                      {t('designer.designs.load')}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={t('designer.designs.delete')}
                      onClick={() => void removeDesign(design.id, design.name)}
                    >
                      <Trash2 aria-hidden className="size-4" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {dragBead ? (
        <div
          aria-hidden
          className="pointer-events-none fixed z-50 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
          style={{ left: pointer.x, top: pointer.y }}
        >
          {dragBead.image ? (
            <img src={dragBead.image} alt="" className="size-full object-contain drop-shadow" />
          ) : (
            <span
              className="size-10 rounded-full border border-black/20"
              style={{ backgroundColor: dragBead.colorHex }}
            />
          )}
        </div>
      ) : null}
    </div>
  )
}
