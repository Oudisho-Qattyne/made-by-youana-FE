import { useEffect, useMemo, useRef, useState } from 'react'
import type { UseFormReturn } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Banknote, CalendarDays, MapPin, Plus, ShieldCheck } from 'lucide-react'

import { formatMoney } from '@core/domain/money'
import { isApiError } from '@core/infrastructure/api'
import { useLanguage } from '@core/infrastructure/i18n'
import { useSite } from '@core/infrastructure/site'
import { Button } from '@core/presentation/ui/buttons/Button'
import { useToast } from '@core/presentation/ui/feedback/Toast'
import { GenericForm } from '@core/presentation/ui/forms/GenericForm'
import type { FieldConfig } from '@core/presentation/ui/forms/GenericForm'
import { applyServerErrors } from '@core/presentation/ui/forms/serverErrors'
import { EmptyState } from '@core/presentation/ui/state/EmptyState'
import { ErrorState } from '@core/presentation/ui/state/ErrorState'
import { Skeleton } from '@core/presentation/ui/state/Skeleton'
import { AddressMap } from '@core/presentation/ui/map/AddressMap'
import { cn } from '@core/presentation/utils/cn'

import {
  useCreateAddress,
  useAddresses,
  useCheckoutCart,
  useCustomDesign,
  usePlaceOrder,
} from '../hooks/useOrders'
import { createAddressSchema } from '../schemas/checkoutSchemas'
import type { AddressFormValues, Translate } from '../schemas/checkoutSchemas'

/** The address form fields, so a server error lands under its own input. */
const ADDRESS_FIELDS = [
  'label',
  'fullName',
  'phone',
  'street',
  'city',
  'postalCode',
  'latitude',
  'longitude',
  'notes',
  'isDefault',
] as const satisfies readonly (keyof AddressFormValues)[]

function placeErrorMessage(
  error: unknown,
  t: Translate,
  fallback: string,
): string {
  if (!isApiError(error)) return fallback
  const code = (error.details as { code?: string } | undefined)?.code
  switch (code) {
    case 'empty_cart':
      return t('checkout.errors.emptyCart')
    case 'unavailable':
      return t('checkout.errors.unavailable')
    case 'window':
      return t('checkout.errors.windowGone')
    case 'window_full':
      return t('checkout.errors.windowFull')
    case 'address':
      return t('checkout.errors.addressGone')
    case 'design':
    case 'out_of_stock':
    case 'inactive_bead':
    case 'too_few':
    case 'too_many':
      return t('designer.errors.ring')
    default:
      return error.isValidationError
        ? (Object.values(error.fieldErrors)[0]?.[0] ?? fallback)
        : fallback
  }
}

export function CheckoutPage() {
  const { t, language } = useLanguage()
  const toast = useToast()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const parsedDesign = Number.parseInt(searchParams.get('design') ?? '', 10)
  const designId =
    Number.isFinite(parsedDesign) && parsedDesign > 0 ? parsedDesign : undefined
  const designQuery = useCustomDesign(designId)
  const cart = useCheckoutCart(designId === undefined)
  const { settings: siteSettings } = useSite()
  const addresses = useAddresses()
  const createAddress = useCreateAddress()
  const place = usePlaceOrder()

  const [selectedAddress, setSelectedAddress] = useState<number | null>(null)
  const [notes, setNotes] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [orderError, setOrderError] = useState<string | null>(null)
  const addressMethods = useRef<UseFormReturn<AddressFormValues> | null>(null)

  const money = (amount: number) => formatMoney(amount, { language })
  const schema = useMemo(() => createAddressSchema(t), [t])

  const fields = useMemo<FieldConfig<AddressFormValues>[]>(
    () => [
      { name: 'label', label: t('checkout.address.label'), hint: t('checkout.address.labelHint') },
      { name: 'fullName', label: t('checkout.address.fullName'), required: true },
      { name: 'phone', label: t('checkout.address.phone'), type: 'tel', required: true },
      { name: 'street', label: t('checkout.address.street'), required: true },
      { name: 'city', label: t('checkout.address.city'), required: true },
      { name: 'postalCode', label: t('checkout.address.postalCode'), required: true },
      {
        name: 'latitude',
        label: t('checkout.address.map'),
        hint: t('checkout.address.mapHint'),
        render: (methods) => (
          <AddressMap
            latitude={methods.watch('latitude')}
            longitude={methods.watch('longitude')}
            onPick={(pin) => {
              methods.setValue('latitude', pin.latitude, { shouldValidate: true })
              methods.setValue('longitude', pin.longitude)
              if (pin.street) {
                methods.setValue('street', pin.street, { shouldValidate: true })
              }
              if (pin.city) {
                methods.setValue('city', pin.city, { shouldValidate: true })
              }
              if (pin.postalCode) {
                methods.setValue('postalCode', pin.postalCode, { shouldValidate: true })
              }
            }}
          />
        ),
      },
      {
        name: 'notes',
        label: t('checkout.address.notes'),
        type: 'textarea',
        rows: 2,
      },
      { name: 'isDefault', label: t('checkout.address.default'), type: 'toggle' },
    ],
    [t],
  )

  useEffect(() => {
    if (selectedAddress !== null || !addresses.data?.length) return
    setSelectedAddress(
      addresses.data.find((address) => address.isDefault)?.id ??
        addresses.data[0].id,
    )
  }, [addresses.data, selectedAddress])

  useEffect(() => {
    if (addresses.isSuccess && addresses.data.length === 0) setShowForm(true)
  }, [addresses.isSuccess, addresses.data])

  const summaryPending = designId !== undefined ? designQuery.isPending : cart.isPending

  if (summaryPending || addresses.isPending) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <Skeleton className="h-8 w-48" />
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-56 rounded-[var(--radius-card)]" />
          <Skeleton className="h-56 rounded-[var(--radius-card)]" />
        </div>
      </div>
    )
  }

  const summaryFailed = designId !== undefined ? designQuery.isError : cart.isError

  if (summaryFailed) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <ErrorState
          title={t('checkout.errors.loadTitle')}
          description={t('checkout.errors.loadBody')}
          onRetry={() => void (designId !== undefined ? designQuery.refetch() : cart.refetch())}
        />
      </div>
    )
  }

  if (designId === undefined && (!cart.data || cart.data.items.length === 0)) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <EmptyState
          title={t('checkout.empty.title')}
          description={t('checkout.empty.body')}
          action={
            <Link
              to="/shop"
              className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              {t('checkout.empty.action')}
            </Link>
          }
        />
      </div>
    )
  }

  const addressList = addresses.data ?? []

  // A custom design replaces the cart: one line, plus the shop delivery fee.
  const design = designId !== undefined ? designQuery.data : undefined
  const lines = design
    ? [{ id: design.id, name: design.name, quantity: 1, lineTotal: design.totalPrice }]
    : (cart.data?.items ?? [])
  const subtotal = design ? design.totalPrice : (cart.data?.subtotal ?? 0)
  const deliveryFee = design ? siteSettings.deliveryFee : (cart.data?.deliveryFee ?? 0)
  const total = subtotal + deliveryFee

  const handleCreateAddress = async (values: AddressFormValues) => {
    setFormError(null)
    try {
      const created = await createAddress.mutateAsync({
        label: values.label,
        fullName: values.fullName,
        phone: values.phone,
        street: values.street,
        city: values.city,
        postalCode: values.postalCode,
        latitude: values.latitude,
        longitude: values.longitude,
        notes: values.notes,
        isDefault: values.isDefault,
      })
      setSelectedAddress(created.id)
      setShowForm(false)
      toast.success(t('checkout.address.saved'))
    } catch (error) {
      const perField = addressMethods.current
        ? applyServerErrors(addressMethods.current, error, ADDRESS_FIELDS)
        : false
      setFormError(perField ? null : t('checkout.errors.generic'))
    }
  }

  const submitOrder = async () => {
    setOrderError(null)
    if (!selectedAddress) {
      setOrderError(t('checkout.errors.chooseAddress'))
      return
    }

    try {
      const order = await place.mutateAsync({
        addressId: selectedAddress,
        notes: notes.trim(),
        designId,
      })
      toast.success(t('checkout.success', { number: order.number }))
      navigate(`/orders/${order.number}?placed=1`)
    } catch (error) {
      setOrderError(placeErrorMessage(error, t, t('checkout.errors.place')))
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          {t('checkout.eyebrow')}
        </p>
        <h1 className="mt-2 font-display text-4xl text-foreground">
          {t('checkout.title')}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          {t('checkout.subtitle')}
        </p>
      </header>

      {orderError ? (
        <p
          role="alert"
          className="mt-6 rounded-xl border border-danger/25 bg-danger-soft px-3 py-2 text-sm text-danger"
        >
          {orderError}
        </p>
      ) : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-5">
          <section className="rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-xl text-foreground">
                <MapPin aria-hidden className="size-4 text-primary" />
                {t('checkout.address.title')}
              </h2>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowForm((current) => !current)}
                leftIcon={<Plus aria-hidden className="size-3.5" />}
              >
                {t('checkout.address.new')}
              </Button>
            </div>

            {addressList.length > 0 ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {addressList.map((address) => (
                  <label
                    key={address.id}
                    className={cn(
                      'cursor-pointer rounded-xl border p-3 text-sm transition',
                      selectedAddress === address.id
                        ? 'border-primary bg-primary-soft/50'
                        : 'border-border bg-surface hover:border-primary/40',
                    )}
                  >
                    <input
                      type="radio"
                      name="address"
                      className="sr-only"
                      checked={selectedAddress === address.id}
                      onChange={() => setSelectedAddress(address.id)}
                    />
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-medium text-foreground">
                        {address.label || address.fullName}
                      </span>
                      {address.isDefault ? (
                        <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
                          {t('checkout.address.defaultBadge')}
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {address.fullName} · {address.phone}
                      <br />
                      {address.street}, {address.postalCode} {address.city}
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                {t('checkout.address.none')}
              </p>
            )}

            {showForm ? (
              <div className="mt-4 rounded-xl border border-dashed border-border p-4">
                <h3 className="font-display text-lg text-foreground">
                  {t('checkout.address.formTitle')}
                </h3>
                {formError ? (
                  <p role="alert" className="mt-2 text-sm text-danger">
                    {formError}
                  </p>
                ) : null}
                <div className="mt-3">
                  <GenericForm<AddressFormValues>
                    schema={schema}
                    fields={fields}
                    onReady={(methods) => {
                      addressMethods.current = methods
                    }}
                    defaultValues={{
                      label: '',
                      fullName: '',
                      phone: '',
                      street: '',
                      city: '',
                      postalCode: '',
                      latitude: null,
                      longitude: null,
                      notes: '',
                      isDefault: addressList.length === 0,
                    }}
                    onSubmit={handleCreateAddress}
                    submitLabel={t('checkout.address.save')}
                    cancelLabel={t('common.cancel')}
                    onCancel={() => setShowForm(false)}
                  />
                </div>
              </div>
            ) : null}
          </section>

          <section className="rounded-[var(--radius-card)] border border-primary/20 bg-primary-soft/40 p-5">
            <h2 className="flex items-center gap-2 font-display text-lg text-foreground">
              <CalendarDays aria-hidden className="size-4 text-primary" />
              {t('checkout.delivery.title')}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {t('checkout.delivery.body')}
            </p>
          </section>

          <section className="rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm">
            <label
              htmlFor="order-notes"
              className="font-display text-xl text-foreground"
            >
              {t('checkout.notes.title')}
            </label>
            <p className="mt-1 text-xs text-muted-foreground">
              {t('checkout.notes.help')}
            </p>
            <textarea
              id="order-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={3}
              maxLength={2000}
              placeholder={t('checkout.notes.placeholder')}
              className="mt-3 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/15"
            />
          </section>
        </div>

        <aside className="h-fit space-y-4 rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm">
          <h2 className="font-display text-xl text-foreground">
            {t('checkout.summary.title')}
          </h2>

          <ul className="space-y-2 text-sm">
            {lines.map((item) => (
              <li key={item.id} className="flex justify-between gap-3">
                <span className="text-muted-foreground">
                  {item.name} × {item.quantity}
                </span>
                <span>{money(item.lineTotal)}</span>
              </li>
            ))}
          </ul>

          {design ? (
            <p className="text-xs text-muted-foreground">
              {t('checkout.custom.note')}
            </p>
          ) : null}

          <dl className="space-y-2 border-t border-border pt-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">{t('checkout.summary.subtotal')}</dt>
              <dd>{money(subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">{t('checkout.summary.delivery')}</dt>
              <dd>
                {deliveryFee === 0
                  ? t('checkout.summary.freeDelivery')
                  : money(deliveryFee)}
              </dd>
            </div>
            <div className="flex justify-between gap-3 border-t border-border pt-2 font-display text-lg">
              <dt>{t('checkout.summary.total')}</dt>
              <dd>{money(total)}</dd>
            </div>
          </dl>

          <div className="rounded-xl border border-primary/25 bg-primary-soft/50 p-3 text-xs">
            <p className="flex items-center gap-2 font-medium text-foreground">
              <Banknote aria-hidden className="size-4 text-primary" />
              {t('checkout.cod.title')}
            </p>
            <p className="mt-1 text-muted-foreground">{t('checkout.cod.body')}</p>
          </div>

          <Button
            className="w-full"
            size="lg"
            loading={place.isPending}
            onClick={() => void submitOrder()}
          >
            {t('checkout.place', { total: money(total) })}
          </Button>

          <p className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck aria-hidden className="mt-0.5 size-3.5 shrink-0" />
            {t('checkout.cod.reassurance')}
          </p>
        </aside>
      </div>
    </div>
  )
}
