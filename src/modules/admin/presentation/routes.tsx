import type { RouteObject } from 'react-router-dom'

import { RequireAdmin } from '@core/presentation/layouts/guards/RouteGuards'

import { AdminBeadsPage } from './pages/AdminBeadsPage'
import { AdminCategoriesPage } from './pages/AdminCategoriesPage'
import { AdminFeedPage } from './pages/AdminFeedPage'
import { AdminBraceletsPage } from './pages/AdminBraceletsPage'
import { AdminChatPage } from './pages/AdminChatPage'
import { AdminCustomerDetailPage } from './pages/AdminCustomerDetailPage'
import { AdminCustomersPage } from './pages/AdminCustomersPage'
import { AdminLayout } from './pages/AdminLayout'
import { AdminOrderDetailPage } from './pages/AdminOrderDetailPage'
import { AdminOrdersPage } from './pages/AdminOrdersPage'
import { AdminSettingsPage } from './pages/AdminSettingsPage'

/** Mounted under the storefront layout, owner role only. */
export const adminRoutes: RouteObject[] = [
  {
    path: 'admin',
    element: (
      <RequireAdmin>
        <AdminLayout />
      </RequireAdmin>
    ),
    children: [
      { index: true, element: <AdminBeadsPage /> },
      { path: 'categories', element: <AdminCategoriesPage /> },
      { path: 'bracelets', element: <AdminBraceletsPage /> },
      { path: 'feed', element: <AdminFeedPage /> },
      { path: 'chat', element: <AdminChatPage /> },
      { path: 'customers', element: <AdminCustomersPage /> },
      { path: 'customers/:id', element: <AdminCustomerDetailPage /> },
      { path: 'orders', element: <AdminOrdersPage /> },
      { path: 'orders/:number', element: <AdminOrderDetailPage /> },
      { path: 'settings', element: <AdminSettingsPage /> },
    ],
  },
]
