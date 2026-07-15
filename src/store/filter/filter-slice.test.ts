import { describe, it, expect, beforeEach } from 'vitest'
import filterReducer, {
  categorySelected,
  sortChanged,
  searchUpdated,
  priceRangeUpdated,
  filtersCleared,
  type FilterSliceState,
} from './filter-slice'

describe('filter slice', () => {
  let initialState: FilterSliceState

  beforeEach(() => {
    initialState = { category: null, sort: null, search: '', priceRange: { min: null, max: null } }
  })

  it('returns the initial state', () => {
    const state = filterReducer(undefined, { type: '@@INIT' })
    expect(state).toEqual(initialState)
  })

  it('selects a category', () => {
    const state = filterReducer(initialState, categorySelected('electronics'))
    expect(state.category).toBe('electronics')
  })

  it('clears a selected category', () => {
    const withCategory = filterReducer(initialState, categorySelected('electronics'))
    const state = filterReducer(withCategory, categorySelected(null))
    expect(state.category).toBeNull()
  })

  it('changes sort order', () => {
    const state = filterReducer(initialState, sortChanged('price_asc'))
    expect(state.sort).toBe('price_asc')
  })

  it('updates search query', () => {
    const state = filterReducer(initialState, searchUpdated('laptop'))
    expect(state.search).toBe('laptop')
  })

  it('updates price range', () => {
    const state = filterReducer(initialState, priceRangeUpdated({ min: 10, max: 100 }))
    expect(state.priceRange).toEqual({ min: 10, max: 100 })
  })

  it('clears all filters', () => {
    let state = filterReducer(initialState, categorySelected('electronics'))
    state = filterReducer(state, sortChanged('price_asc'))
    state = filterReducer(state, searchUpdated('test'))
    state = filterReducer(state, filtersCleared())
    expect(state).toEqual(initialState)
  })
})
