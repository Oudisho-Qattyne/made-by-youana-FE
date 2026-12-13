import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { formatDate } from '@core/domain/date'
import { formatMoney } from '@core/domain/money'
import { useLanguage } from '@core/infrastructure/i18n'
import { ErrorState } from '@core/presentation/ui/state/ErrorState'
import { DataTable } from '@core/presentation/ui/tables/DataTable'
import type { ColumnDef } from '@core/presentation/ui/tables/DataTable'

import type { AdminCustomer } from '../../domain/entities/adminCustomers'
import { useAdminCustomers } from '../hooks/useAdminCustomers'

const PAGE_SIZE = 24

function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(timer)
  }, [value, delay])
  return debounced
}

export function AdminCustomersPage() {
  const { t, language } = useLanguage()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search)
  const customers = useAdminCustomers({ search: debouncedSearch, page })

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch])

  const totalPages = customers.data
    ? Math.max(1, Math.ceil(customers.data.count / PAGE_SIZE))
    : 1

  const columns: ColumnDef<AdminCustomer>[] = [
    {
      key: 'name',
      label: t('admin.customers.columns.name'),
      width: 220,
      render: (row) => (
        <span>
          {row.displayName || row.name}
          <span className="block text-[11px] text-muted-foreground">{row.email}</span>
        </span>
      ),
    },
    {
      key: 'phone',
      label: t('admin.customers.columns.phone'),
      width: 150,
      render: (row) =>
        row.phone || (
          <span className="text-xs text-muted-foreground">{t('admin.customers.none')}</span>
        ),
    },
    {
      key: 'orderCount',
      label: t('admin.customers.columns.orders'),
      width: 90,
      align: 'end',
    },
    {
      key: 'spent',
      label: t('admin.customers.columns.spent'),
      width: 120,
      align: 'end',
      render: (row) => formatMoney(row.spent, { language }),
    },
    {
      key: 'dateJoined',
      label: t('admin.customers.columns.joined'),
      width: 130,
      render: (row) => formatDate(row.dateJoined, language),
    },
    {
      key: 'actions',
      label: t('admin.table.actions'),
      width: 100,
      align: 'end',
      render: () => (
        <span className="text-xs font-medium text-primary">
          {t('admin.customers.open')}
        </span>
      ),
    },
  ]

  return (
    <div>
      <div>
        <h2 className="font-display text-2xl text-foreground">
          {t('admin.customers.title')}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t('admin.customers.subtitle')}
        </p>
      </div>

      <div className="mt-5">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t('admin.customers.search')}
          className="h-10 w-full max-w-sm rounded-full border border-border bg-surface px-4 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/15"
        />
      </div>

      <div className="mt-4">
        {customers.isError ? (
          <ErrorState
            title={t('admin.customers.errors.loadTitle')}
            description={t('admin.customers.errors.loadBody')}
            onRetry={() => void customers.refetch()}
          />
        ) : (
          <DataTable<AdminCustomer>
            columns={columns}
            data={customers.data?.results ?? []}
            loading={customers.isPending}
            emptyMessage={t('admin.customers.empty')}
            onRowClick={(row) => navigate(`/admin/customers/${row.id}`)}
            pagination={{
              page,
              totalPages,
              totalItems: customers.data?.count ?? 0,
              onPageChange: setPage,
            }}
          />
        )}
      </div>
    </div>
  )
}
