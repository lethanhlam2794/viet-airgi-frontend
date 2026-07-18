import {
  storefrontCategories,
  storefrontGenres,
} from '@/components/features/home-page/data/storefront-mock.generated'
import {
  getGenresHref,
  getCategoryProductsHref,
  getGenreProductsHref,
} from '@/constants/routes'
import type {
  StorefrontNavigationTree,
  NavigableCategory,
  NavigableGenre,
} from '../types/storefront-navigation'

export function resolveStorefrontNavigation(locale: string): StorefrontNavigationTree {
  // Get active categories sorted by sortOrder
  const activeCategories = storefrontCategories
    .filter((c) => c.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder)

  // Map to NavigableCategory and populate genres
  const categories: NavigableCategory[] = activeCategories.map((cat) => {
    const activeGenresForCat = storefrontGenres
      .filter((g) => g.categoryId === cat.id && g.isActive)
      .map((genre): NavigableGenre => ({
        id: genre.id,
        categoryId: genre.categoryId,
        slug: genre.slug,
        name: genre.name,
        href: getGenreProductsHref(locale, genre.id),
        isActive: genre.isActive,
      }))

    return {
      id: cat.id,
      slug: cat.slug,
      icon: cat.icon,
      name: cat.name,
      description: cat.description,
      href: getCategoryProductsHref(locale, cat.id),
      isActive: cat.isActive,
      sortOrder: cat.sortOrder,
      genres: activeGenresForCat,
    }
  })

  return {
    allCategoriesHref: getGenresHref(locale),
    categories,
  }
}
