import { describe, it, expect } from 'vitest'
import { makeStore } from './store'

describe('makeStore', () => {
  it('creates a store with the expected reducer keys', () => {
    const store = makeStore()
    const state = store.getState()

    expect(state).toHaveProperty('cart')
    expect(state).toHaveProperty('filter')
    expect(state).toHaveProperty('ui')
    expect(state).toHaveProperty('auth')
    expect(state).toHaveProperty('api')
  })

  it('returns independent state containers on each call', () => {
    const storeA = makeStore()
    const storeB = makeStore()

    storeA.dispatch({ type: 'cart/cartOpened' })

    const stateA = storeA.getState()
    const stateB = storeB.getState()

    expect(stateA.cart.isOpen).toBe(true)
    expect(stateB.cart.isOpen).toBe(false)
  })

  it('typed hooks provide the correct store types', () => {
    const store = makeStore()
    const state = store.getState()

    expect(typeof state.cart.isOpen).toBe('boolean')
    expect(typeof state.ui.mobileMenuOpen).toBe('boolean')
    expect(typeof state.ui.searchOpen).toBe('boolean')
    expect(typeof state.auth.status).toBe('string')
  })
})
