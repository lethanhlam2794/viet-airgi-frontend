'use client'

import type { ReactNode } from 'react'
import { ThemeProvider } from './theme-provider'
import { ReduxProvider } from './redux-provider'

export function ApplicationProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <ReduxProvider>{children}</ReduxProvider>
    </ThemeProvider>
  )
}
