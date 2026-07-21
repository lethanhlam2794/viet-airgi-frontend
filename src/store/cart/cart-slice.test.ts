import { describe, it, expect, beforeEach } from 'vitest'
import cartReducer, {
  itemAdded,
  itemRemoved,
  itemQuantityUpdated,
  cartCleared,
  cartToggled,
  cartOpened,
  cartClosed,
  hydrateFromStorage,
  type CartSliceState,
} from './cart-slice'

describe('cart slice', () => {
  let initialState: CartSliceState

  beforeEach(() => {
    initialState = { items: [], isOpen: false, isHydrated: false, selectedIds: [] }
  })

  it('returns the initial state', () => {
    const state = cartReducer(undefined, { type: '@@INIT' })
    expect(state).toEqual(initialState)
  })

  it('adds a new item with itemAdded', () => {
    const state = cartReducer(initialState, itemAdded({ productId: 'p1', quantity: 2 }))
    expect(state.items).toHaveLength(1)
    expect(state.items[0]).toEqual({ productId: 'p1', quantity: 2 })
  })

  it('increments quantity when adding an existing item', () => {
    const withItem = cartReducer(initialState, itemAdded({ productId: 'p1', quantity: 1 }))
    const state = cartReducer(withItem, itemAdded({ productId: 'p1', quantity: 3 }))
    expect(state.items).toHaveLength(1)
    expect(state.items[0].quantity).toBe(4)
  })

  it('removes an item with itemRemoved', () => {
    const withItem = cartReducer(initialState, itemAdded({ productId: 'p1', quantity: 1 }))
    const state = cartReducer(withItem, itemRemoved({ productId: 'p1' }))
    expect(state.items).toHaveLength(0)
  })

  it('does not remove unrelated items', () => {
    let state = cartReducer(initialState, itemAdded({ productId: 'p1', quantity: 1 }))
    state = cartReducer(state, itemAdded({ productId: 'p2', quantity: 1 }))
    state = cartReducer(state, itemRemoved({ productId: 'p1' }))
    expect(state.items).toHaveLength(1)
    expect(state.items[0].productId).toBe('p2')
  })

  it('updates quantity with itemQuantityUpdated', () => {
    let state = cartReducer(initialState, itemAdded({ productId: 'p1', quantity: 1 }))
    state = cartReducer(state, itemQuantityUpdated({ productId: 'p1', quantity: 5 }))
    expect(state.items[0].quantity).toBe(5)
  })

  it('clears the cart with cartCleared', () => {
    let state = cartReducer(initialState, itemAdded({ productId: 'p1', quantity: 1 }))
    state = cartReducer(state, cartCleared())
    expect(state.items).toHaveLength(0)
  })

  it('toggles cart drawer open/closed', () => {
    const opened = cartReducer(initialState, cartToggled())
    expect(opened.isOpen).toBe(true)
    const closed = cartReducer(opened, cartToggled())
    expect(closed.isOpen).toBe(false)
  })

  it('explicitly opens and closes the cart', () => {
    const opened = cartReducer(initialState, cartOpened())
    expect(opened.isOpen).toBe(true)
    const closed = cartReducer(opened, cartClosed())
    expect(closed.isOpen).toBe(false)
  })
})
