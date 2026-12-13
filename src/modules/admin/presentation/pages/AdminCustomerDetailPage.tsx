import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Mail, MapPin, Phone, ShoppingBag, User } from 'lucide-react'

import { formatDate, formatDateTime } from '@core/domain/date'
import { formatMoney } from '@core/domain/money'
import { useLanguage } from '@core/infrastructure/i18n'
import { ErrorState } from '@core/presentation/ui/state/ErrorState'
import { Skeleton } from '@core/presentation/ui/state/Skeleton'
import { DataTable } from '@core/presentation/ui/tables/DataTable'
import type { ColumnDef } from '@core/presentation/ui/tables/DataTable'

import type { AdminOrderSummary } from '../../domain/entities/adminOrders'
import { OrderStatusPill } from '../components/OrderStatusPill'
import { useAdminCustomer } from '../hooks/useAdminCustomers'

export function AdminCustomerDetailPage() {
  const { t, language } = useLanguage()
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const customerId = id ? Number.parseInt(id, 10) : undefined
  const profile = useAdminCustomer(customerId)

  if (profile.isPending) {
    return (
      <div>
        <Skeleton className="h-8 w-56" />
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          <Skeleton className="h-36 rounded-[var(--radius-card)]" />
          <Skeleton className="h-36 rounded-[var(--radius-card)]" />
          <Skeleton className="h-36 rounded-[var(--radius-card)]" />
        </div>
      </div>
    )
  }

  if (profile.isError || !profile.data) {
    return (
      <ErrorState
        title={t('admin.customers.errors.loadTitle')}
        description={t('admin.customers.errors.loadBody')}
        onRetry={() => void profile.refetch()}
      />
    )
  }

  const { customer, addresses, orders, stats } = profile.data
  const money = (amount: number) => formatMoney(amount, { language })

  const columns: ColumnDef<AdminOrderSummary>[] = [
    {
      key: 'number',
      label: t('admin.orders.columns.number'),
      width: 150,
      render: (row) => <span className="font-mono text-xs">{row.number}</span>,
    },
    {
      key: 'items',
      label: t('admin.orders.columns.items'),
      width: 220,
      render: (row) => (
        <span className="text-xs">{row.itemNames.join(', ') || '—'}</span>
      ),
    },
    {
      key: 'total',
      label: t('admin.orders.columns.total'),
      width: 100,
      align: 'end',
      render: (row) => money(row.total),
    },
    {
      key: 'createdAt',
      label: t('admin.orders.columns.placed'),
      width: 130,
      render: (row) => formatDate(row.createdAt, language),
    },
    {
      key: 'status',
      label: t('admin.orders.columns.status'),
      width: 140,
      render: (row) => <OrderStatusPill status={row.status} />,
    },
    {
      key: 'actions',
      label: t('admin.table.actions'),
      width: 90,
      align: 'end',
      render: () => (
        <span className="text-xs font-medium text-primary">
          {t('admin.orders.open')}
        </span>
      ),
    },
  ]

  return (
    <div>
      <Link
        to="/admin/customers"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-3.5" />
        {t('admin.customers.back')}
      </Link>

      <h2 className="mt-3 font-display text-2xl text-foreground">
        {customer.displayName || customer.name}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {t('admin.customers.since', { date: formatDate(customer.dateJoined, language) })}
      </p>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <section className="rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm">
          <h3 className="flex items-center gap-2 font-display text-lg text-foreground">
            <User aria-hidden className="size-4 text-primary" />
            {t('admin.customers.info')}
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex items-center gap-2 text-foreground">
              <Mail aria-hidden className="size-3.5 text-muted-foreground" />
              {customer.email}
            </li>
            <li className="flex items-center gap-2 text-foreground">
              <Phone aria-hidden className="size-3.5 text-muted-foreground" />
              {customer.phone || (
                <span className="text-muted-foreground">{t('admin.customers.none')}</span>
              )}
            </li>
            <li className="text-xs text-muted-foreground">
              {customer.isActive
                ? t('admin.customers.active')
                : t('admin.customers.inactive')}
            </li>
          </ul>
        </section>

        <section className="rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm">
          <h3 className="flex items-center gap-2 font-display text-lg text-foreground">
            <ShoppingBag aria-hidden className="size-4 text-primary" />
            {t('admin.customers.spending')}
          </h3>
          <dl className="mt-3 space-y-1.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">{t('admin.customers.columns.orders')}</dt>
              <dd>{stats.orderCount}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">{t('admin.customers.columns.spent')}</dt>
              <dd>{money(stats.spent)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">{t('admin.customers.lastOrder')}</dt>
              <dd>
                {stats.lastOrderAt
                  ? formatDateTime(stats.lastOrderAt, language)
                  : t('admin.customers.none')}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm">
          <h3 className="flex items-center gap-2 font-display text-lg text-foreground">
            <MapPin aria-hidden className="size-4 text-primary" />
            {t('admin.customers.addresses')}
          </h3>
          {addresses.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">{t('admin.customers.noAddresses')}</p>
          ) : (
            <ul className="mt-3 space-y-3 text-sm">
              {addresses.map((address) => (
                <li key={address.id}>
                  <p className="text-foreground">
                    {address.fullName}
                    {address.isDefault ? (
                      <span className="ms-2 rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-semibold uppercase text-primary">
                        {t('admin.customers.default')}
                      </span>
                    ) : null}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {address.street}, {address.postalCode} {address.city}
                  </p>
                  <p className="text-xs text-muted-foreground">{address.phone}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-6">
        <h3 className="font-display text-xl text-foreground">
          {t('admin.customers.orderHistory', { count: stats.orderCount })}
        </h3>
        <div className="mt-3">
          <DataTable<AdminOrderSummary>
            columns={columns}
            data={orders}
            loading={false}
            emptyMessage={t('admin.customers.noOrders')}
            onRowClick={(row) => navigate(`/admin/orders/${row.number}`)}
          />
        </div>
      </section>
    </div>
  )
}
