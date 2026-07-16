import {
  storefrontCategories,
  storefrontGenres,
  storefrontProducts,
  storefrontSellers,
} from '@/components/features/home-page/data/storefront-mock.generated'
import type {
  HomeLocale,
  HomeProduct,
  LocalizedHomeText,
  StorefrontProduct,
  StorefrontSeller,
} from '@/components/features/home-page/types/home-page'
import { PLACEHOLDER_PALETTE } from '@/components/features/home-page/data/storefront-visual-config'
import type { PlaceholderTone } from '@/components/features/home-page/data/storefront-visual-config'

export function getLocalizedStorefrontText(copy: LocalizedHomeText, locale: string): string {
  const supportedLocale: HomeLocale = locale === 'vi' || locale === 'ja' ? locale : 'en'

  return copy[supportedLocale]
}

export function getGenresByCategoryId(categoryId: string) {
  return storefrontGenres.filter((genre) => genre.categoryId === categoryId && genre.isActive)
}

export function getSellerById(sellerId: string): StorefrontSeller | undefined {
  return storefrontSellers.find((seller) => seller.id === sellerId)
}

export function resolveStorefrontProducts(productIds: readonly string[]): StorefrontProduct[] {
  const productsById = new Map<string, StorefrontProduct>(
    storefrontProducts.map((product) => [product.id, product]),
  )

  return productIds
    .map((productId) => productsById.get(productId))
    .filter((product): product is StorefrontProduct => product !== undefined)
}

export function toHomeProduct(product: StorefrontProduct, locale: string): HomeProduct {
  return {
    id: product.id,
    title: getLocalizedStorefrontText(product.title, locale),
    image: product.images[0]?.url ?? '',
    href: product.href,
  }
}

export function formatStorefrontPrice(product: StorefrontProduct, locale: string): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: product.price.currency,
    maximumFractionDigits: 0,
  }).format(product.price.amount)
}

export function createPlaceholderImageUrl(
  width: number,
  height: number,
  text: string,
  tone: PlaceholderTone = 'product-thumb',
): string {
  const { background, foreground } = PLACEHOLDER_PALETTE[tone]
  return `https://placehold.co/${width}x${height}/${background}/${foreground}.png?text=${encodeURIComponent(text)}`
}

export { storefrontCategories }
