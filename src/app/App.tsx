import { RouterProvider } from 'react-router-dom'

import { AppErrorBoundary } from '@core/presentation/feedback/AppErrorBoundary'
import { SplashScreen } from '@core/presentation/overlays/SplashScreen'

import { AppProviders } from './providers'
import { router } from './router'

export function App() {
  return (
    <AppProviders>
      <SplashScreen />
      <AppErrorBoundary>
        <RouterProvider router={router} />
      </AppErrorBoundary>
    </AppProviders>
  )
}
