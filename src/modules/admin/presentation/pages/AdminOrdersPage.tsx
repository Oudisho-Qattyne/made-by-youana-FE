import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { formatDate, formatDateTime } from '@core/domain/date'
import { formatMoney } from '@core/domain/money'
import { useLanguage } from '@core/infrastructure/i18n'
import { ErrorState } from '@core/presentation/ui/state/ErrorState'
import { DataTable } from '@core/presentation/ui/tables/DataTable'
import type { ColumnDef } from '@core/presentation/ui/tables/DataTable'

import type { AdminOrderSummary } from '../../domain/entities/adminOrders'
import { useAdminOrders } from '../hooks/useAdminOrders'
import { OrderStatusPill } from '../components/OrderStatusPill'

const PAGE_SIZE = 24

const STATUSES = [
  'pending',
  'confirmed',
  'in_production',
  'ready',
  'shipped',
  'delivered',
  'cancelled',
] as const

function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(timer)
  }, [value, delay])
  return debounced
}

export function AdminOrdersPage() {
  const { t, language } = useLanguage()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search)
  const orders = useAdminOrders({ search: debouncedSearch, status, page })

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, status])

  const totalPages = orders.data
    ? Math.max(1, Math.ceil(orders.data.count / PAGE_SIZE))
    : 1

  const columns: ColumnDef<AdminOrderSummary>[] = [
    {
      key: 'number',
      label: t('admin.orders.columns.number'),
      width: 150,
      render: (row) => <span className="font-mono text-xs">{row.number}</span>,
    },
    {
      key: 'customer',
      label: t('admin.orders.columns.customer'),
      width: 210,
      render: (row) => (
        <span>
          {row.customer.displayName || row.customer.email}
          <span className="block text-[11px] text-muted-foreground">
            {row.customer.email}
          </span>
        </span>
      ),
    },
    {
      key: 'itemCount',
      label: t('admin.orders.columns.items'),
      width: 90,
    },
    {
      key: 'total',
      label: t('admin.orders.columns.total'),
      width: 110,
      render: (row) => formatMoney(row.total, { language }),
    },
    {
      key: 'createdAt',
      label: t('admin.orders.columns.placed'),
      width: 130,
      render: (row) => formatDate(row.createdAt, language),
    },
    {
      key: 'delivery',
      label: t('admin.orders.delivery.title'),
      width: 190,
      render: (row) =>
        row.deliveryFrom && row.deliveryTo ? (
          <span className="text-xs">
            {formatDateTime(row.deliveryFrom, language)}
            <span className="block text-[11px] text-muted-foreground">
              {formatDateTime(row.deliveryTo, language)}
            </span>
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">
            {t('orders.deliveryPending')}
          </span>
        ),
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
      width: 100,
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
      <div>
        <h2 className="font-display text-2xl text-foreground">
          {t('admin.orders.title')}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t('admin.orders.subtitle')}
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t('admin.orders.search')}
          className="h-10 w-full max-w-sm rounded-full border border-border bg-surface px-4 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/15"
        />
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          {t('admin.orders.filterLabel')}
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="h-10 cursor-pointer rounded-full border border-border bg-surface px-3 text-sm text-foreground outline-none focus:border-primary"
          >
            <option value="">{t('admin.orders.filterAll')}</option>
            {STATUSES.map((option) => (
              <option key={option} value={option}>
                {t(`orders.status.${option}`)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-4">
        {orders.isError ? (
          <ErrorState
            title={t('orders.errors.loadTitle')}
            description={t('orders.errors.loadBody')}
            onRetry={() => void orders.refetch()}
          />
        ) : (
          <DataTable<AdminOrderSummary>
            columns={columns}
            data={orders.data?.results ?? []}
            loading={orders.isPending}
            emptyMessage={t('admin.orders.empty')}
            onRowClick={(row) => navigate(`/admin/orders/${row.number}`)}
            pagination={{
              page,
              totalPages,
              totalItems: orders.data?.count ?? 0,
              onPageChange: setPage,
            }}
          />
        )}
      </div>
    </div>
  )
}
