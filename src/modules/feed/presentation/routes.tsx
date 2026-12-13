import type { RouteObject } from 'react-router-dom'

import { FeedPage } from './pages/FeedPage'

/** Public news: everyone reads; a login is needed to like and to comment. */
export const feedRoutes: RouteObject[] = [{ path: 'feed', element: <FeedPage /> }]
