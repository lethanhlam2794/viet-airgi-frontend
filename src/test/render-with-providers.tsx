import { type ReactElement, useState } from 'react'
import { render, type RenderOptions, type RenderResult } from '@testing-library/react'
import { Provider } from 'react-redux'
import { makeStore, type AppStore, type RootState } from '@/store/store'
import { NextIntlClientProvider } from 'next-intl'

import enMessages from '@/i18n/locales/en.json'

interface ProvidersWrapperProps {
  children: React.ReactNode
  preloadedState?: Partial<RootState>
  store?: AppStore
}

function ProvidersWrapper({ children, preloadedState, store }: ProvidersWrapperProps) {
  const [defaultStore] = useState(() => {
    const s = makeStore()
    if (preloadedState) {
      return makeStore()
    }
    return s
  })

  const resolvedStore = store ?? defaultStore

  return (
    <Provider store={resolvedStore}>
      <NextIntlClientProvider locale="en" messages={enMessages}>
        {children}
      </NextIntlClientProvider>
    </Provider>
  )
}

interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  preloadedState?: Partial<RootState>
  store?: AppStore
}

export function renderWithProviders(ui: ReactElement, options?: CustomRenderOptions): RenderResult {
  const { preloadedState, store, ...renderOptions } = options ?? {}

  return render(ui, {
    wrapper: (props) => (
      <ProvidersWrapper preloadedState={preloadedState} store={store} {...props} />
    ),
    ...renderOptions,
  })
}

export { makeStore }
