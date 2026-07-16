import {
  getActiveProductsByGenreId,
  getActiveProductsByCategoryId,
  getLocalizedStorefrontText,
} from '@/components/features/home-page/data/storefront-data'
import { storefrontGenres } from '@/components/features/home-page/data/storefront-mock.generated'
import type { StorefrontProduct } from '@/components/features/home-page/types/home-page'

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
}

export interface ProductListingViewModel {
  products: ProductListingProduct[]
  genreName: string | null
  emptyReason: string | null
}

function toListingProduct(product: StorefrontProduct, locale: string): ProductListingProduct {
  return {
    id: product.id,
    title: getLocalizedStorefrontText(product.title, locale),
    image: product.images[0]?.url ?? '',
    href: product.href,
    genreId: product.genreId,
  }
}

export function resolveProductListingViewModel(
  filter: ProductListingFilter,
  locale: string,
): ProductListingViewModel {
  const genresById = new Map(storefrontGenres.map((g) => [g.id, g]))

  if (filter.genreId) {
    const genre = genresById.get(filter.genreId)

    if (!genre || !genre.isActive) {
      return {
        products: [],
        genreName: null,
        emptyReason: 'genre_not_found',
      }
    }

    if (filter.categoryId && genre.categoryId !== filter.categoryId) {
      return {
        products: [],
        genreName: null,
        emptyReason: 'genre_category_mismatch',
      }
    }

    const products = getActiveProductsByGenreId(filter.genreId)

    return {
      products: products.map((p) => toListingProduct(p, locale)),
      genreName: getLocalizedStorefrontText(genre.name, locale),
      emptyReason: null,
    }
  }

  if (filter.categoryId) {
    const activeGenres = storefrontGenres.filter(
      (g) => g.categoryId === filter.categoryId && g.isActive,
    )

    if (activeGenres.length === 0) {
      return {
        products: [],
        genreName: null,
        emptyReason: 'category_not_found',
      }
    }

    const products = getActiveProductsByCategoryId(filter.categoryId)

    return {
      products: products.map((p) => toListingProduct(p, locale)),
      genreName: null,
      emptyReason: null,
    }
  }

  const activeProducts = storefrontGenres
    .filter((g) => g.isActive)
    .flatMap((g) => getActiveProductsByGenreId(g.id))

  return {
    products: activeProducts.map((p) => toListingProduct(p, locale)),
    genreName: null,
    emptyReason: null,
  }
}
