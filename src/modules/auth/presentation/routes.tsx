import type { RouteObject } from 'react-router-dom'

import {
  GuestOnly,
  RequireAuth,
} from '@core/presentation/layouts/guards/RouteGuards'

import { AccountPage } from './pages/AccountPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'

/** Mounted as children of the storefront layout by the app router. */
export const authRoutes: RouteObject[] = [
  {
    path: 'login',
    element: (
      <GuestOnly>
        <LoginPage />
      </GuestOnly>
    ),
  },
  {
    path: 'register',
    element: (
      <GuestOnly>
        <RegisterPage />
      </GuestOnly>
    ),
  },
  {
    path: 'account',
    element: (
      <RequireAuth>
        <AccountPage />
      </RequireAuth>
    ),
  },
]
