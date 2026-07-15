import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface FilterSliceState {
  category: string | null
  sort: string | null
  search: string
  priceRange: { min: number | null; max: number | null }
}

const initialState: FilterSliceState = {
  category: null,
  sort: null,
  search: '',
  priceRange: { min: null, max: null },
}

const filterSlice = createSlice({
  name: 'filter',
  initialState,
  reducers: {
    categorySelected(state, action: PayloadAction<string | null>) {
      state.category = action.payload
    },
    sortChanged(state, action: PayloadAction<string | null>) {
      state.sort = action.payload
    },
    searchUpdated(state, action: PayloadAction<string>) {
      state.search = action.payload
    },
    priceRangeUpdated(state, action: PayloadAction<{ min: number | null; max: number | null }>) {
      state.priceRange = action.payload
    },
    filtersCleared(state) {
      state.category = null
      state.sort = null
      state.search = ''
      state.priceRange = { min: null, max: null }
    },
  },
})

export const { categorySelected, sortChanged, searchUpdated, priceRangeUpdated, filtersCleared } =
  filterSlice.actions

export default filterSlice.reducer
