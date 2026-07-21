import { createSelector } from '@reduxjs/toolkit'
import type { RootState } from '../store'
import { cartItemKey } from './cart-slice'

export const selectCartItems = (state: RootState) => state.cart.items
export const selectCartIsOpen = (state: RootState) => state.cart.isOpen
export const selectCartSelectedIds = (state: RootState) => state.cart.selectedIds

export const selectCartItemCount = createSelector(selectCartItems, (items) =>
  items.reduce((total, item) => total + item.quantity, 0),
)

export const selectCartItemById = (productId: string, variantId?: string) =>
  createSelector(selectCartItems, (items) =>
    items.find((item) => item.productId === productId && item.variantId === variantId),
  )

export const selectSelectedCartItems = createSelector(
  [selectCartItems, selectCartSelectedIds],
  (items, selectedIds) =>
    items.filter((item) => selectedIds.includes(cartItemKey(item.productId, item.variantId))),
)

export const selectSelectedItemCount = createSelector(
  selectSelectedCartItems,
  (items) => items.reduce((sum, item) => sum + item.quantity, 0),
)
