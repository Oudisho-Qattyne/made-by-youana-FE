import type { RouteObject } from 'react-router-dom'

import { DesignerPage } from './pages/DesignerPage'

/** Public: a guest may build a ring; saving needs a login. */
export const designerRoutes: RouteObject[] = [
  { path: 'designer', element: <DesignerPage /> },
]
