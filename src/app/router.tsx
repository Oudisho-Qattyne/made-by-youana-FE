import { createBrowserRouter } from 'react-router-dom'

import { StorefrontLayout } from '@core/presentation/layouts/StorefrontLayout'
import { NotFoundPage } from '@core/presentation/pages/NotFoundPage'

import { adminRoutes } from '@modules/admin/presentation/routes'
import { authRoutes } from '@modules/auth/presentation/routes'
import { cartRoutes } from '@modules/cart/presentation/routes'
import { chatRoutes } from '@modules/chat/presentation/routes'
import { catalogRoutes } from '@modules/catalog/presentation/routes'
import { designerRoutes } from '@modules/designer/presentation/routes'
import { feedRoutes } from '@modules/feed/presentation/routes'
import { orderRoutes } from '@modules/orders/presentation/routes'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <StorefrontLayout />,
    children: [
      ...catalogRoutes,
      ...designerRoutes,
      ...feedRoutes,
      ...chatRoutes,
      ...cartRoutes,
      ...orderRoutes,
      ...authRoutes,
      ...adminRoutes,
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
