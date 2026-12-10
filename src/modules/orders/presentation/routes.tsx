import type { RouteObject } from 'react-router-dom'

import { RequireAuth } from '@core/presentation/layouts/guards/RouteGuards'

import { CheckoutPage } from './pages/CheckoutPage'
import { OrderDetailPage } from './pages/OrderDetailPage'
import { OrdersPage } from './pages/OrdersPage'

/** Mounted as children of the storefront layout by the app router. */
export const orderRoutes: RouteObject[] = [
  {
    path: 'checkout',
    element: (
      <RequireAuth>
        <CheckoutPage />
      </RequireAuth>
    ),
  },
  {
    path: 'orders',
    element: (
      <RequireAuth>
        <OrdersPage />
      </RequireAuth>
    ),
  },
  {
    path: 'orders/:number',
    element: (
      <RequireAuth>
        <OrderDetailPage />
      </RequireAuth>
    ),
  },
]
