'use client'

import { type ReactNode, useEffect, useState } from 'react'
import { Provider } from 'react-redux'
import { makeStore } from '@/store/store'
import { hydrateFromStorage } from '@/store/cart/cart-slice'

export function ReduxProvider({ children }: { children: ReactNode }) {
  const [store] = useState(() => makeStore())

  useEffect(() => {
    store.dispatch(hydrateFromStorage())
  }, [store])

  return <Provider store={store}>{children}</Provider>
}
