import { createSlice } from '@reduxjs/toolkit'

export interface UiSliceState {
  mobileMenuOpen: boolean
  searchOpen: boolean
}

const initialState: UiSliceState = {
  mobileMenuOpen: false,
  searchOpen: false,
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    mobileMenuToggled(state) {
      state.mobileMenuOpen = !state.mobileMenuOpen
    },
    mobileMenuOpened(state) {
      state.mobileMenuOpen = true
    },
    mobileMenuClosed(state) {
      state.mobileMenuOpen = false
    },
    searchToggled(state) {
      state.searchOpen = !state.searchOpen
    },
    searchOpened(state) {
      state.searchOpen = true
    },
    searchClosed(state) {
      state.searchOpen = false
    },
    uiReset(state) {
      state.mobileMenuOpen = false
      state.searchOpen = false
    },
  },
})

export const {
  mobileMenuToggled,
  mobileMenuOpened,
  mobileMenuClosed,
  searchToggled,
  searchOpened,
  searchClosed,
  uiReset,
} = uiSlice.actions

export default uiSlice.reducer
