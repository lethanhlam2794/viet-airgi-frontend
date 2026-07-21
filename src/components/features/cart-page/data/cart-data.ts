import { resolveStorefrontProducts, formatStorefrontPrice } from '@/components/features/home-page/data/storefront-data'
import type { StorefrontProduct } from '@/components/features/home-page/types/home-page'
import type { CartItem } from '@/store/cart/cart-slice'
import { formatVND } from '@/lib/format-currency'

export type CartItemStatus = 'available' | 'missing' | 'inactive' | 'out_of_stock' | 'quantity_adjusted'

export interface CartItemViewModel {
  productId: string
  variantId?: string
  quantity: number
  title: string
  image: string
  price: {
    amount: number
    currency: 'VND'
    compareAtAmount: number | null
    discountPercent: number
  }
  purchase: {
    minQuantity: number
    maxQuantity: number
    step: number
  }
  slug: string
  href: string
  formattedPrice: string
  status: CartItemStatus
  adjustedQuantity?: number
  availableStock: number
}

export interface CartViewModel {
  items: CartItemViewModel[]
  itemCount: number
  subtotal: number
  formattedSubtotal: string
  isEmpty: boolean
  hasErrors: boolean
}

function findProduct(productId: string): StorefrontProduct | undefined {
  const products = resolveStorefrontProducts([productId])
  return products[0]
}

function resolveCartItem(item: CartItem): CartItemViewModel {
  const product = findProduct(item.productId)

  if (!product) {
    return {
      productId: item.productId,
      variantId: item.variantId,
      quantity: 0,
      title: item.productId,
      image: '',
      price: { amount: 0, currency: 'VND', compareAtAmount: null, discountPercent: 0 },
      purchase: { minQuantity: 1, maxQuantity: 999, step: 1 },
      slug: '',
      href: '#',
      formattedPrice: '',
      status: 'missing',
      availableStock: 0,
    }
  }

  if (product.status !== 'active') {
    return {
      productId: item.productId,
      variantId: item.variantId,
      quantity: 0,
      title: product.title.vi || product.title.en,
      image: product.images[0]?.url ?? '',
      price: product.price,
      purchase: product.purchase,
      slug: product.slug,
      href: '#',
      formattedPrice: '',
      status: 'inactive',
      availableStock: 0,
    }
  }

  const available = product.inventory.available
  const title = product.title.vi || product.title.en
  const image = product.images[0]?.url ?? ''
  const formattedPrice = formatStorefrontPrice(product, 'vi')

  let status: CartItemStatus = 'available'
  let quantity = item.quantity
  let adjustedQuantity: number | undefined

  if (available <= 0) {
    status = 'out_of_stock'
    quantity = 0
  } else if (quantity > available || quantity > product.purchase.maxQuantity) {
    status = 'quantity_adjusted'
    adjustedQuantity = quantity
    quantity = Math.min(available, product.purchase.maxQuantity)
  } else if (quantity < product.purchase.minQuantity && available >= product.purchase.minQuantity) {
    status = 'quantity_adjusted'
    adjustedQuantity = quantity
    quantity = product.purchase.minQuantity
  }

  return {
    productId: item.productId,
    variantId: item.variantId,
    quantity,
    title,
    image,
    price: product.price,
    purchase: product.purchase,
    slug: product.slug,
    href: `#`,
    formattedPrice,
    status,
    adjustedQuantity,
    availableStock: available,
  }
}

export function resolveCartViewModel(items: CartItem[]): CartViewModel {
  if (items.length === 0) {
    return {
      items: [],
      itemCount: 0,
      subtotal: 0,
      formattedSubtotal: '0 ₫',
      isEmpty: true,
      hasErrors: false,
    }
  }

  const resolved = items.map(resolveCartItem)

  const validItems = resolved.filter((item) => item.status !== 'missing' && item.status !== 'inactive')
  const itemCount = validItems.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = validItems.reduce((sum, item) => sum + item.price.amount * item.quantity, 0)
  const hasErrors = resolved.some((item) => item.status !== 'available')
  const isEmpty = validItems.length === 0

  return {
    items: resolved,
    itemCount,
    subtotal,
    formattedSubtotal: formatVND(subtotal),
    isEmpty,
    hasErrors,
  }
}
