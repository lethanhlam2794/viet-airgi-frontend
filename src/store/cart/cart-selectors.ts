import { createSelector } from '@reduxjs/toolkit'
import type { RootState } from '../store'

export const selectCartItems = (state: RootState) => state.cart.items
export const selectCartIsOpen = (state: RootState) => state.cart.isOpen

export const selectCartItemCount = createSelector(selectCartItems, (items) =>
  items.reduce((total, item) => total + item.quantity, 0),
)

export const selectCartItemById = (productId: string, variantId?: string) =>
  createSelector(selectCartItems, (items) =>
    items.find((item) => item.productId === productId && item.variantId === variantId),
  )
