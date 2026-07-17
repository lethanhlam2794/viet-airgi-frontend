import {
  storefrontCategories,
  storefrontGenres,
  storefrontProducts,
  storefrontSellers,
  storefrontHomeSections,
} from '@/components/features/home-page/data/storefront-mock.generated'
import type {
  HomeLocale,
  HomeProduct,
  LocalizedHomeText,
  StorefrontCategory,
  StorefrontProduct,
  StorefrontSeller,
} from '@/components/features/home-page/types/home-page'
import { PLACEHOLDER_PALETTE } from '@/components/features/home-page/data/storefront-visual-config'
import type { PlaceholderTone } from '@/components/features/home-page/data/storefront-visual-config'

export function getLocalizedStorefrontText(copy: LocalizedHomeText, locale: string): string {
  const supportedLocale: HomeLocale = locale === 'vi' || locale === 'ja' ? locale : 'en'
  return copy[supportedLocale]
}

export function getActiveSortedCategories(locale?: string): StorefrontCategory[] {
  return [...storefrontCategories]
    .filter((c) => c.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((c) => {
      if (!locale) return c
      return {
        ...c,
        href: `/${locale}/genres#category-${c.id}`,
      }
    })
}

export function getActiveStorefrontProducts(locale?: string): StorefrontProduct[] {
  return storefrontProducts
    .filter((product) => product.status === 'active')
    .map((product) => {
      const title = getLocalizedStorefrontText(product.title, locale ?? 'en')
      return {
        ...product,
        images: product.images.map((img, index) => ({
          ...img,
          url: createPlaceholderImageUrl(300, 300, `${title} (${index + 1})`, 'product-thumb'),
        })),
      }
    })
}

export function getGenresByCategoryId(categoryId: string, locale?: string) {
  const genres = storefrontGenres.filter((genre) => genre.categoryId === categoryId && genre.isActive)
  if (!locale) return genres
  return genres.map((g) => ({
    ...g,
    href: `/${locale}/genres#genre-${g.id}`,
  }))
}

export function getSellerById(sellerId: string): StorefrontSeller | undefined {
  return storefrontSellers.find((seller) => seller.id === sellerId)
}

export function resolveStorefrontProducts(productIds: readonly string[], locale?: string): StorefrontProduct[] {
  const productsById = new Map<string, StorefrontProduct>(
    storefrontProducts.map((product) => {
      const title = getLocalizedStorefrontText(product.title, locale ?? 'en')
      return [
        product.id,
        {
          ...product,
          images: product.images.map((img, index) => ({
            ...img,
            url: createPlaceholderImageUrl(300, 300, `${title} (${index + 1})`, 'product-thumb'),
          })),
        },
      ]
    }),
  )
  return productIds
    .map((productId) => productsById.get(productId))
    .filter((product): product is StorefrontProduct => product !== undefined)
}

export function getActiveProductsByGenreId(genreId: string): StorefrontProduct[] {
  return storefrontProducts
    .filter((p) => p.genreId === genreId && p.status === 'active')
    .slice()
}

export function getActiveProductsByCategoryId(categoryId: string): StorefrontProduct[] {
  return storefrontProducts
    .filter((p) => p.categoryId === categoryId && p.status === 'active')
    .slice()
}

export function toHomeProduct(product: StorefrontProduct, locale: string): HomeProduct {
  return {
    id: product.id,
    title: getLocalizedStorefrontText(product.title, locale),
    image: product.images[0]?.url ?? '',
    href: product.href,
  }
}

export function resolveHeroBenefitProducts(locale: string): HomeProduct[] {
  const heroBenefits = storefrontHomeSections.heroBenefits
  if (!heroBenefits) return []
  const products = resolveStorefrontProducts(heroBenefits.productIds)
  return products.map((p) => toHomeProduct(p, locale))
}

export function getSourcingSolutionGroups() {
  return storefrontHomeSections.sourcingSolutions ?? []
}

export function getShowcases() {
  return storefrontHomeSections.showcases ?? []
}

export function getHotCategoryIds(): string[] {
  return storefrontHomeSections.navigation?.hotCategoryIds ?? []
}

export function getMobileCategoryIds(): string[] {
  return storefrontHomeSections.navigation?.mobileCategoryIds ?? []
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
