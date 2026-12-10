import type { RouteObject } from 'react-router-dom'

import { RequireAdmin } from '@core/presentation/layouts/guards/RouteGuards'

import { AdminBeadsPage } from './pages/AdminBeadsPage'
import { AdminBraceletsPage } from './pages/AdminBraceletsPage'
import { AdminLayout } from './pages/AdminLayout'
import { AdminOrderDetailPage } from './pages/AdminOrderDetailPage'
import { AdminOrdersPage } from './pages/AdminOrdersPage'
import { AdminSettingsPage } from './pages/AdminSettingsPage'
import { AdminWindowsPage } from './pages/AdminWindowsPage'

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
      { path: 'bracelets', element: <AdminBraceletsPage /> },
      { path: 'orders', element: <AdminOrdersPage /> },
      { path: 'orders/:number', element: <AdminOrderDetailPage /> },
      { path: 'windows', element: <AdminWindowsPage /> },
      { path: 'settings', element: <AdminSettingsPage /> },
    ],
  },
]
