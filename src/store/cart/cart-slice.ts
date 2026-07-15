import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface CartItem {
  productId: string
  quantity: number
  variantId?: string
}

export interface CartSliceState {
  items: CartItem[]
  isOpen: boolean
}

const initialState: CartSliceState = {
  items: [],
  isOpen: false,
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    itemAdded(state, action: PayloadAction<CartItem>) {
      const existing = state.items.find(
        (item) =>
          item.productId === action.payload.productId &&
          item.variantId === action.payload.variantId,
      )
      if (existing) {
        existing.quantity += action.payload.quantity
      } else {
        state.items.push(action.payload)
      }
    },
    itemRemoved(state, action: PayloadAction<{ productId: string; variantId?: string }>) {
      state.items = state.items.filter(
        (item) =>
          !(
            item.productId === action.payload.productId &&
            item.variantId === action.payload.variantId
          ),
      )
    },
    itemQuantityUpdated(
      state,
      action: PayloadAction<{ productId: string; variantId?: string; quantity: number }>,
    ) {
      const item = state.items.find(
        (i) => i.productId === action.payload.productId && i.variantId === action.payload.variantId,
      )
      if (item && action.payload.quantity > 0) {
        item.quantity = action.payload.quantity
      }
    },
    cartCleared(state) {
      state.items = []
    },
    cartToggled(state) {
      state.isOpen = !state.isOpen
    },
    cartOpened(state) {
      state.isOpen = true
    },
    cartClosed(state) {
      state.isOpen = false
    },
  },
})

export const {
  itemAdded,
  itemRemoved,
  itemQuantityUpdated,
  cartCleared,
  cartToggled,
  cartOpened,
  cartClosed,
} = cartSlice.actions

export default cartSlice.reducer
