import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface CartItem {
  productId: string
  quantity: number
  variantId?: string
}

export function cartItemKey(productId: string, variantId?: string): string {
  return `${productId}::${variantId ?? 'default'}`
}

export interface CartSliceState {
  items: CartItem[]
  isOpen: boolean
  isHydrated: boolean
  selectedIds: string[]
}

const CART_STORAGE_KEY = 'vietagri-cart-v1'

interface PersistedCartV1 {
  version: 1
  items: CartItem[]
}

function isPersistedCartV1(data: unknown): data is PersistedCartV1 {
  if (typeof data !== 'object' || data === null) return false
  const d = data as Record<string, unknown>
  if (d.version !== 1) return false
  if (!Array.isArray(d.items)) return false
  return d.items.every(
    (item: unknown): item is CartItem => {
      const i = item as Record<string, unknown>
      return (
        typeof i.productId === 'string' &&
        typeof i.quantity === 'number' &&
        i.quantity > 0 &&
        Number.isFinite(i.quantity)
      )
    },
  )
}

function loadPersistedCart(): CartItem[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!isPersistedCartV1(parsed)) return []
    return parsed.items
  } catch {
    return []
  }
}

function persistCart(items: CartItem[]): void {
  if (typeof window === 'undefined') return
  try {
    const payload: PersistedCartV1 = { version: 1, items }
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(payload))
  } catch {
    /* storage full or unavailable */
  }
}

function clampQuantity(quantity: number): number {
  if (!Number.isFinite(quantity) || quantity <= 0) return 1
  return Math.floor(quantity)
}

const initialState: CartSliceState = {
  items: [],
  isOpen: false,
  isHydrated: false,
  selectedIds: [],
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    hydrateFromStorage(state) {
      if (state.isHydrated) return
      state.items = loadPersistedCart()
      state.selectedIds = state.items.map((i) => cartItemKey(i.productId, i.variantId))
      state.isHydrated = true
    },
    itemAdded(state, action: PayloadAction<CartItem>) {
      const quantity = clampQuantity(action.payload.quantity)
      const existing = state.items.find(
        (item) =>
          item.productId === action.payload.productId &&
          item.variantId === action.payload.variantId,
      )
      if (existing) {
        existing.quantity += quantity
      } else {
        state.items.push({ ...action.payload, quantity })
        const key = cartItemKey(action.payload.productId, action.payload.variantId)
        if (!state.selectedIds.includes(key)) {
          state.selectedIds.push(key)
        }
      }
      persistCart(state.items)
    },
    itemRemoved(state, action: PayloadAction<{ productId: string; variantId?: string }>) {
      const key = cartItemKey(action.payload.productId, action.payload.variantId)
      state.items = state.items.filter(
        (item) =>
          !(
            item.productId === action.payload.productId &&
            item.variantId === action.payload.variantId
          ),
      )
      state.selectedIds = state.selectedIds.filter((id) => id !== key)
      persistCart(state.items)
    },
    itemQuantityUpdated(
      state,
      action: PayloadAction<{ productId: string; variantId?: string; quantity: number }>,
    ) {
      const item = state.items.find(
        (i) => i.productId === action.payload.productId && i.variantId === action.payload.variantId,
      )
      if (item) {
        const clamped = clampQuantity(action.payload.quantity)
        if (clamped > 0) {
          item.quantity = clamped
        }
      }
      persistCart(state.items)
    },
    cartCleared(state) {
      state.items = []
      state.selectedIds = []
      persistCart(state.items)
    },
    toggleItemSelected(state, action: PayloadAction<{ productId: string; variantId?: string }>) {
      const key = cartItemKey(action.payload.productId, action.payload.variantId)
      const idx = state.selectedIds.indexOf(key)
      if (idx >= 0) {
        state.selectedIds.splice(idx, 1)
      } else {
        state.selectedIds.push(key)
      }
    },
    selectAllItems(state) {
      state.selectedIds = state.items.map((i) => cartItemKey(i.productId, i.variantId))
    },
    deselectAllItems(state) {
      state.selectedIds = []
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
  toggleItemSelected,
  selectAllItems,
  deselectAllItems,
  cartToggled,
  cartOpened,
  cartClosed,
  hydrateFromStorage,
} = cartSlice.actions

export default cartSlice.reducer
