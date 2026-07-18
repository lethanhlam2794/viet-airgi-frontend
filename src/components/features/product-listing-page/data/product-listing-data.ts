import {
  getActiveProductsByGenreId,
  getActiveProductsByCategoryId,
  getLocalizedStorefrontText,
  formatStorefrontPrice,
  storefrontCategories,
} from '@/components/features/home-page/data/storefront-data'
import { storefrontGenres } from '@/components/features/home-page/data/storefront-mock.generated'
import type { StorefrontProduct } from '@/components/features/home-page/types/home-page'
import { getProductDetailHref } from '@/constants/routes'

export interface ProductListingFilter {
  genreId?: string
  categoryId?: string
}

export interface ProductListingProduct {
  id: string
  title: string
  image: string
  href: string
  genreId: string
  priceFormatted: string
  minQuantity: number
  unit: string
  soldCount: number
  ratingCount: number
  ratingAverage: number
}

export interface ProductListingViewModel {
  products: ProductListingProduct[] // Backward compatibility for "You May Like"
  genreName: string | null
  categoryName: string | null
  description: string | null
  emptyReason: string | null

  // Featured sections
  trendingProducts: ProductListingProduct[]
  bestSellingProducts: ProductListingProduct[]
  newArrivalProducts: ProductListingProduct[]
  growthProducts: ProductListingProduct[]
}

export function getProductUnit(product: StorefrontProduct, locale: string): string {
  const isVi = locale === 'vi'
  const isJa = locale === 'ja'
  const title = (
    product.title[locale as 'vi' | 'en' | 'ja'] ||
    product.title['vi'] ||
    ''
  ).toLowerCase()
  const sku = (product.sku || '').toLowerCase()

  if (isVi) {
    if (
      title.includes('giống') ||
      title.includes('con') ||
      sku.includes('seedling') ||
      product.genreId.includes('seed')
    ) {
      if (product.categoryId === 'cat-seeds-seedlings') {
        return title.includes('cây') ? 'Cây' : 'Túi'
      }
      return 'Con'
    }
    if (title.includes('túi')) return 'Túi'
    if (title.includes('bao')) return 'Bao'
    if (title.includes('lít') || title.includes('chai')) return 'Chai'
    if (title.includes('hộp')) return 'Hộp'
    if (title.includes('kg')) return 'Kg'
    return 'Cái'
  } else if (isJa) {
    if (title.includes('種') || title.includes('苗') || product.genreId.includes('seed')) {
      return '袋'
    }
    if (title.includes('袋') || title.includes('バッグ')) return '袋'
    if (title.includes('包') || title.includes('パック')) return 'パック'
    if (title.includes('リットル') || title.includes('ボトル')) return 'ボトル'
    if (title.includes('箱')) return '箱'
    if (title.includes('kg') || title.includes('キロ')) return 'kg'
    return '個'
  } else {
    if (
      title.includes('seedling') ||
      title.includes('sprout') ||
      product.genreId.includes('seed')
    ) {
      return title.includes('plant') ? 'Plant' : 'Bag'
    }
    if (title.includes('bag') || title.includes('túi')) return 'Bag'
    if (title.includes('bao') || title.includes('pack') || title.includes('sack')) return 'Sack'
    if (title.includes('liter') || title.includes('bottle')) return 'Bottle'
    if (title.includes('box')) return 'Box'
    if (title.includes('kg')) return 'Kg'
    if (product.genreId.includes('aquaculture')) return 'Pc'
    return 'Piece'
  }
}

function toListingProduct(product: StorefrontProduct, locale: string): ProductListingProduct {
  return {
    id: product.id,
    title: getLocalizedStorefrontText(product.title, locale),
    image: product.images[0]?.url ?? '',
    href: getProductDetailHref(locale, product.slug),
    genreId: product.genreId,
    priceFormatted: formatStorefrontPrice(product, locale),
    minQuantity: product.purchase.minQuantity,
    unit: getProductUnit(product, locale),
    soldCount: product.soldCount,
    ratingCount: product.rating.count,
    ratingAverage: product.rating.average,
  }
}

export function resolveProductListingViewModel(
  filter: ProductListingFilter,
  locale: string,
): ProductListingViewModel {
  const genresById = new Map(storefrontGenres.map((g) => [g.id, g]))

  let matchingProducts: StorefrontProduct[] = []
  let genreName: string | null = null
  let categoryName: string | null = null
  let description: string | null = null
  let emptyReason: string | null = null

  if (filter.genreId) {
    const genre = genresById.get(filter.genreId)

    if (!genre || !genre.isActive) {
      emptyReason = 'genre_not_found'
    } else {
      const category = storefrontCategories.find((c) => c.id === genre.categoryId && c.isActive)
      if (!category) {
        emptyReason = 'genre_not_found'
      } else if (filter.categoryId && genre.categoryId !== filter.categoryId) {
        emptyReason = 'genre_category_mismatch'
      } else {
        matchingProducts = getActiveProductsByGenreId(filter.genreId, locale)
        genreName = getLocalizedStorefrontText(genre.name, locale)
        categoryName = getLocalizedStorefrontText(category.name, locale)
        description = getLocalizedStorefrontText(category.description, locale)
      }
    }
  } else if (filter.categoryId) {
    const category = storefrontCategories.find((c) => c.id === filter.categoryId && c.isActive)

    if (!category) {
      emptyReason = 'category_not_found'
    } else {
      const activeGenres = storefrontGenres.filter(
        (g) => g.categoryId === filter.categoryId && g.isActive,
      )

      if (activeGenres.length === 0) {
        emptyReason = 'category_not_found'
      } else {
        matchingProducts = getActiveProductsByCategoryId(filter.categoryId, locale)
        categoryName = getLocalizedStorefrontText(category.name, locale)
        description = getLocalizedStorefrontText(category.description, locale)
      }
    }
  } else {
    matchingProducts = storefrontGenres
      .filter((g) => g.isActive)
      .flatMap((g) => getActiveProductsByGenreId(g.id, locale))
  }

  if (emptyReason) {
    return {
      products: [],
      genreName: null,
      categoryName: null,
      description: null,
      emptyReason,
      trendingProducts: [],
      bestSellingProducts: [],
      newArrivalProducts: [],
      growthProducts: [],
    }
  }

  // Sort and select 3 products for each featured section
  const trending = [...matchingProducts]
    .sort((a, b) => b.rating.count - a.rating.count || a.id.localeCompare(b.id))
    .slice(0, 3)
    .map((p) => toListingProduct(p, locale))

  const bestSelling = [...matchingProducts]
    .sort((a, b) => b.soldCount - a.soldCount || a.id.localeCompare(b.id))
    .slice(0, 3)
    .map((p) => toListingProduct(p, locale))

  const newArrivals = [...matchingProducts]
    .sort((a, b) => {
      const aNew = a.badges.includes('new') ? 1 : 0
      const bNew = b.badges.includes('new') ? 1 : 0
      return bNew - aNew || a.id.localeCompare(b.id)
    })
    .slice(0, 3)
    .map((p) => toListingProduct(p, locale))

  const growth = [...matchingProducts]
    .sort(
      (a, b) =>
        b.rating.average - a.rating.average ||
        b.soldCount - a.soldCount ||
        a.id.localeCompare(b.id),
    )
    .slice(0, 3)
    .map((p) => toListingProduct(p, locale))

  const products = matchingProducts.map((p) => toListingProduct(p, locale))

  return {
    products,
    genreName,
    categoryName,
    description,
    emptyReason: null,
    trendingProducts: trending,
    bestSellingProducts: bestSelling,
    newArrivalProducts: newArrivals,
    growthProducts: growth,
  }
}
