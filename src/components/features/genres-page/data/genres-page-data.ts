import {
  getActiveSortedCategories,
  getGenresByCategoryId,
  resolveStorefrontProducts,
  getLocalizedStorefrontText,
} from '@/components/features/home-page/data/storefront-data'
import {
  GENRES_MACRO_GROUPS,
  HOT_SEARCH_GENRE_IDS,
} from '@/components/features/genres-page/data/genres-page-config'
import type {
  GenresMacroGroupViewModel,
  GenresHotSearchViewModel,
  GenresPageViewModel,
  GenresCategoryViewModel,
} from '@/components/features/genres-page/types/genres-page'
import type {
  StorefrontCategory,
  StorefrontGenre,
} from '@/components/features/home-page/types/home-page'
import { storefrontGenres } from '@/components/features/home-page/data/storefront-mock.generated'
import {
  getCategoryProductsHref,
  getGenreProductsHref,
} from '@/constants/routes'

function buildCategoryViewModel(
  category: StorefrontCategory,
  genres: StorefrontGenre[],
  locale: string,
): GenresCategoryViewModel {
  return {
    id: category.id,
    name: getLocalizedStorefrontText(category.name, locale),
    href: getCategoryProductsHref(locale, category.id),
    genres: genres.map((genre) => ({
      id: genre.id,
      name: getLocalizedStorefrontText(genre.name, locale),
      href: getGenreProductsHref(locale, genre.id),
    })),
  }
}

function resolveRepresentativeImage(productId: string, locale: string): { url: string; alt: string } {
  const products = resolveStorefrontProducts([productId], locale)
  if (products.length === 0) return { url: '', alt: '' }
  const product = products[0]
  return {
    url: product.images[0]?.url ?? '',
    alt: product.images[0]?.alt ?? '',
  }
}

export function resolveGenresPageViewModel(locale: string): GenresPageViewModel {
  const activeCategories = getActiveSortedCategories(locale)
  const categoriesById = new Map(activeCategories.map((c) => [c.id, c]))

  const macroGroups: GenresMacroGroupViewModel[] = []
  const groupedCategoryIds = new Set<string>()

  for (const groupConfig of GENRES_MACRO_GROUPS) {
    const categories: GenresCategoryViewModel[] = []

    for (const categoryId of groupConfig.categoryIds) {
      const category = categoriesById.get(categoryId)
      if (!category) continue

      const genres = getGenresByCategoryId(categoryId, locale)
      if (genres.length === 0) continue

      categories.push(buildCategoryViewModel(category, genres, locale))
      groupedCategoryIds.add(categoryId)
    }

    if (categories.length === 0) continue

    const img = resolveRepresentativeImage(groupConfig.representativeProductId, locale)

    macroGroups.push({
      key: groupConfig.id,
      titleKey: groupConfig.titleKey,
      categories,
      representativeImage: img.url,
      representativeAlt: img.alt,
      tone: groupConfig.tone,
    })
  }

  // Collect ungrouped active categories with active genres
  const remainingCategories: GenresCategoryViewModel[] = []
  for (const category of activeCategories) {
    if (!groupedCategoryIds.has(category.id)) {
      const genres = getGenresByCategoryId(category.id, locale)
      if (genres.length > 0) {
        remainingCategories.push(buildCategoryViewModel(category, genres, locale))
      }
    }
  }

  // Append ungrouped active categories to the last group, or create a fallback group
  if (remainingCategories.length > 0) {
    if (macroGroups.length > 0) {
      macroGroups[macroGroups.length - 1].categories.push(...remainingCategories)
    } else {
      macroGroups.push({
        key: 'other-categories',
        titleKey: 'macroGroupTitleOtherCategories',
        categories: remainingCategories,
        representativeImage: '',
        representativeAlt: '',
        tone: 'tone-slate',
      })
    }
  }

  const genresById = new Map(storefrontGenres.map((g) => [g.id, g]))

  const hotSearches: GenresHotSearchViewModel[] = HOT_SEARCH_GENRE_IDS.flatMap((genreId) => {
    const genre = genresById.get(genreId)
    if (!genre || !genre.isActive) return []
    return [
      {
        id: genre.id,
        name: getLocalizedStorefrontText(genre.name, locale),
        href: getGenreProductsHref(locale, genre.id),
      },
    ]
  })

  return { macroGroups, hotSearches }
}

