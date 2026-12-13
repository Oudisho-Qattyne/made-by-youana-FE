import type { RouteObject } from 'react-router-dom'

import { RequireAuth } from '@core/presentation/layouts/guards/RouteGuards'

import { ChatPage } from './pages/ChatPage'

/** The chat belongs to an account, so a guest is sent to the login page. */
export const chatRoutes: RouteObject[] = [
  {
    path: 'chat',
    element: (
      <RequireAuth>
        <ChatPage />
      </RequireAuth>
    ),
  },
]
