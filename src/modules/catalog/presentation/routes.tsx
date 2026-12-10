import type { RouteObject } from 'react-router-dom'

import { BeadsPage } from './pages/BeadsPage'
import { BraceletDetailPage } from './pages/BraceletDetailPage'
import { HomePage } from './pages/HomePage'
import { ShopPage } from './pages/ShopPage'

/** Mounted as children of the storefront layout by the app router. */
export const catalogRoutes: RouteObject[] = [
  { index: true, element: <HomePage /> },
  { path: 'shop', element: <ShopPage /> },
  { path: 'bracelets/:slug', element: <BraceletDetailPage /> },
  { path: 'beads', element: <BeadsPage /> },
]
