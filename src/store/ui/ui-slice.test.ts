import { describe, it, expect, beforeEach } from 'vitest'
import uiReducer, {
  mobileMenuToggled,
  mobileMenuOpened,
  mobileMenuClosed,
  searchToggled,
  searchOpened,
  uiReset,
  type UiSliceState,
} from './ui-slice'

describe('ui slice', () => {
  let initialState: UiSliceState

  beforeEach(() => {
    initialState = { mobileMenuOpen: false, searchOpen: false }
  })

  it('returns the initial state', () => {
    const state = uiReducer(undefined, { type: '@@INIT' })
    expect(state).toEqual(initialState)
  })

  it('toggles mobile menu', () => {
    const opened = uiReducer(initialState, mobileMenuToggled())
    expect(opened.mobileMenuOpen).toBe(true)
    const closed = uiReducer(opened, mobileMenuToggled())
    expect(closed.mobileMenuOpen).toBe(false)
  })

  it('explicitly opens and closes mobile menu', () => {
    const opened = uiReducer(initialState, mobileMenuOpened())
    expect(opened.mobileMenuOpen).toBe(true)
    const closed = uiReducer(opened, mobileMenuClosed())
    expect(closed.mobileMenuOpen).toBe(false)
  })

  it('toggles search', () => {
    const opened = uiReducer(initialState, searchToggled())
    expect(opened.searchOpen).toBe(true)
    const closed = uiReducer(opened, searchToggled())
    expect(closed.searchOpen).toBe(false)
  })

  it('resets all UI state', () => {
    let state = uiReducer(initialState, mobileMenuOpened())
    state = uiReducer(state, searchOpened())
    state = uiReducer(state, uiReset())
    expect(state).toEqual(initialState)
  })
})
