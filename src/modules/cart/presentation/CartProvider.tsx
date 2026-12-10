import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'

import { useAuth } from '@core/infrastructure/auth'
import { apiClient } from '@core/infrastructure/api'
import { cartCountStore } from '@core/infrastructure/cart-count'
import {
  ADD_TO_CART_EVENT,
  type AddToCartDetail,
} from '@core/infrastructure/cart-events'
import { useLanguage } from '@core/infrastructure/i18n'
import { useToast } from '@core/presentation/ui/feedback/Toast'

import type {
  Cart,
  CartLineView,
  CartView,
  GuestLine,
  MergeResult,
} from '../domain/entities/cart'
import { createCartRepository } from '../infrastructure/repositories/cartRepository'
import {
  readGuestCart,
  writeGuestCart,
} from '../infrastructure/storage/guestCartStorage'
import { CartContext, CartOperationError } from './cartContext'
import type { CartContextValue } from './cartContext'

function guestView(lines: GuestLine[]): CartView {
  const items: CartLineView[] = lines.map((line) => ({
    key: `g-${line.braceletId}`,
    braceletId: line.braceletId,
    name: line.name,
    slug: line.slug,
    price: line.price,
    quantity: line.quantity,
    stock: line.stock,
    image: line.image,
    isAvailable: line.stock > 0,
    lineTotal: line.price * line.quantity,
  }))
  return {
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.lineTotal, 0),
    deliveryFee: 0,
    total: items.reduce((sum, item) => sum + item.lineTotal, 0),
    issues: items
      .filter((item) => !item.isAvailable || item.quantity > item.stock)
      .map((item) => ({
        itemId: item.braceletId,
        bracelet: item.name,
        reason: !item.isAvailable ? ('out_of_stock' as const) : ('quantity' as const),
      })),
  }
}

function serverView(cart: Cart): CartView {
  return {
    items: cart.items.map(
      (item): CartLineView => ({
        key: String(item.id),
        braceletId: item.bracelet.id,
        name: item.bracelet.name,
        slug: item.bracelet.slug,
        price: item.bracelet.price,
        quantity: item.quantity,
        stock: item.stock,
        image: item.bracelet.coverImage,
        isAvailable: item.isAvailable,
        lineTotal: item.lineTotal,
      }),
    ),
    itemCount: cart.itemCount,
    subtotal: cart.subtotal,
    deliveryFee: cart.deliveryFee,
    total: cart.total,
    issues: cart.issues,
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { status } = useAuth()
  const { t } = useLanguage()
  const toast = useToast()
  const queryClient = useQueryClient()
  const repository = useMemo(() => createCartRepository(apiClient), [])

  const [guestLines, setGuestLines] = useState<GuestLine[]>(() => readGuestCart())
  const [mergeNotice, setMergeNotice] = useState<MergeResult | null>(null)
  const [lastError, setLastError] = useState<string | null>(null)
  const merging = useRef(false)

  const isAuthenticated = status === 'authenticated'

  const serverCart = useQuery({
    queryKey: ['cart'],
    queryFn: () => repository.get(),
    enabled: isAuthenticated,
  })

  const [guestBusy, setGuestBusy] = useState(false)

  const commitGuest = useCallback((lines: GuestLine[]) => {
    setGuestLines(lines)
    writeGuestCart(lines)
  }, [])

  const view = useMemo<CartView | undefined>(() => {
    if (isAuthenticated) return serverCart.data ? serverView(serverCart.data) : undefined
    return guestView(guestLines)
  }, [isAuthenticated, serverCart.data, guestLines])

  useEffect(() => {
    cartCountStore.set(view?.itemCount ?? 0)
  }, [view?.itemCount])

  const invalidate = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['cart'] })
  }, [queryClient])

  const add = useCallback(
    async (bracelet: AddToCartDetail, quantity = 1) => {
      setLastError(null)
      if (isAuthenticated) {
        try {
          const result = await repository.add(bracelet.id, quantity)
          await invalidate()
          return { clamped: result.clamped }
        } catch (error) {
          setLastError(t('cart.errors.add'))
          throw error
        }
      }

      if (bracelet.stock <= 0) {
        setLastError(t('cart.errors.outOfStock', { name: bracelet.name }))
        throw new CartOperationError('out_of_stock')
      }

      // Read the stored lines, not this render's copy: two quick clicks must
      // both count instead of overwriting each other.
      const lines = readGuestCart()
      const existing = lines.find((line) => line.braceletId === bracelet.id)
      const current = existing?.quantity ?? 0
      const target = Math.min(current + quantity, bracelet.stock)
      const next: GuestLine[] = existing
        ? lines.map((line) =>
            line.braceletId === bracelet.id
              ? { ...line, quantity: target, stock: bracelet.stock }
              : line,
          )
        : [
            ...lines,
            {
              braceletId: bracelet.id,
              slug: bracelet.slug,
              name: bracelet.name,
              price: bracelet.price,
              image: bracelet.coverImage,
              quantity: target,
              stock: bracelet.stock,
            },
          ]
      commitGuest(next)
      return { clamped: target < current + quantity }
    },
    [commitGuest, invalidate, isAuthenticated, repository, t],
  )

  const addRef = useRef(add)
  useEffect(() => {
    addRef.current = add
  }, [add])

  const setQuantity = useCallback(
    async (key: string, quantity: number) => {
      setLastError(null)
      const safe = Math.max(1, Math.trunc(quantity))
      if (isAuthenticated) {
        try {
          const result = await repository.updateQuantity(Number(key), safe)
          await invalidate()
          return { clamped: result.clamped }
        } catch (error) {
          setLastError(t('cart.errors.update'))
          throw error
        }
      }

      const braceletId = Number(key.replace('g-', ''))
      const line = guestLines.find((item) => item.braceletId === braceletId)
      const target = line && line.stock > 0 ? Math.min(safe, line.stock) : safe
      commitGuest(
        guestLines.map((item) =>
          item.braceletId === braceletId ? { ...item, quantity: target } : item,
        ),
      )
      return { clamped: target < safe }
    },
    [commitGuest, guestLines, invalidate, isAuthenticated, repository, t],
  )

  const removeLine = useCallback(
    async (key: string) => {
      setLastError(null)
      if (isAuthenticated) {
        await repository.remove(Number(key))
        await invalidate()
        return
      }
      const braceletId = Number(key.replace('g-', ''))
      commitGuest(guestLines.filter((item) => item.braceletId !== braceletId))
    },
    [commitGuest, guestLines, invalidate, isAuthenticated, repository],
  )

  const clear = useCallback(async () => {
    setLastError(null)
    if (isAuthenticated) {
      await repository.clear()
      await invalidate()
      return
    }
    commitGuest([])
  }, [commitGuest, invalidate, isAuthenticated, repository])

  // Hand a guest cart to the server exactly once after signing in.
  useEffect(() => {
    if (!isAuthenticated || guestLines.length === 0 || merging.current) return
    merging.current = true
    void (async () => {
      setGuestBusy(true)
      try {
        const result = await repository.merge(
          guestLines.map((line) => ({
            bracelet: line.braceletId,
            quantity: line.quantity,
            name: line.name,
          })),
        )
        commitGuest([])
        setMergeNotice({ added: result.added, skipped: result.skipped })
        await queryClient.invalidateQueries({ queryKey: ['cart'] })
      } catch {
        setLastError(t('cart.errors.merge'))
      } finally {
        merging.current = false
        setGuestBusy(false)
      }
    })()
  }, [commitGuest, guestLines, isAuthenticated, queryClient, repository, t])

  // Catalog asks for an add through a window event; the cart owns the logic.
  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<AddToCartDetail>).detail
      if (!detail) return
      void (async () => {
        try {
          const result = await addRef.current(detail)
          if (result.clamped) {
            toast.info(t('cart.toast.clamped', { name: detail.name }))
          } else {
            toast.success(t('cart.toast.added', { name: detail.name }))
          }
        } catch {
          toast.error(t('cart.errors.add'))
        }
      })()
    }
    window.addEventListener(ADD_TO_CART_EVENT, handler)
    return () => window.removeEventListener(ADD_TO_CART_EVENT, handler)
  }, [t, toast])

  const value = useMemo<CartContextValue>(
    () => ({
      cart: view,
      isGuest: !isAuthenticated,
      isPending: isAuthenticated && serverCart.isPending,
      isError: isAuthenticated && serverCart.isError,
      refetch: () => void serverCart.refetch(),
      busy: guestBusy,
      add,
      setQuantity,
      removeLine,
      clear,
      mergeNotice,
      dismissMergeNotice: () => setMergeNotice(null),
      lastError,
      clearError: () => setLastError(null),
    }),
    [
      add,
      clear,
      guestBusy,
      isAuthenticated,
      lastError,
      mergeNotice,
      removeLine,
      serverCart,
      setQuantity,
      view,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
