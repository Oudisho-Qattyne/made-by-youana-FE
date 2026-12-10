import type { RouteObject } from 'react-router-dom'

import { CartPage } from './pages/CartPage'

/** Mounted as children of the storefront layout by the app router. */
export const cartRoutes: RouteObject[] = [{ path: 'cart', element: <CartPage /> }]
