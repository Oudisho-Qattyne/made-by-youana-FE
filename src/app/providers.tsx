import { QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'

import { apiClient, authTokenStore } from '@core/infrastructure/api'
import { AuthProvider } from '@core/infrastructure/auth'
import { I18nProvider } from '@core/infrastructure/i18n'
import { SiteProvider } from '@core/infrastructure/site'
import { ThemeProvider } from '@core/infrastructure/theme/ThemeProvider'
import { ToastProvider } from '@core/presentation/ui/feedback/Toast'

import { createLoadSessionUsecase } from '@modules/auth/application/usecases/loadSession'
import { createAuthRepository } from '@modules/auth/infrastructure/repositories/authRepository'
import { CartProvider } from '@modules/cart/presentation/CartProvider'

import { queryClient } from './queryClient'

// One repository + use case for the session bootstrap. Hooks build their own
// per page, but this one must be stable across renders for AuthProvider.
const authRepository = createAuthRepository(apiClient)
const loadSession = createLoadSessionUsecase(authRepository)
const resolveUser = () => loadSession.execute()
const subscribeToSessionExpiry = (handler: () => void) =>
  apiClient.setUnauthorizedHandler(handler)

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <I18nProvider>
        <SiteProvider>
          <QueryClientProvider client={queryClient}>
          <AuthProvider
            tokenStore={authTokenStore}
            resolveUser={resolveUser}
            subscribeToSessionExpiry={subscribeToSessionExpiry}
          >
            <ToastProvider>
              <CartProvider>{children}</CartProvider>
            </ToastProvider>
          </AuthProvider>
          </QueryClientProvider>
        </SiteProvider>
      </I18nProvider>
    </ThemeProvider>
  )
}
