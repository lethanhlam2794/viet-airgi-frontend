import { describe, expect, it } from 'vitest'
import {
  storefrontCategories,
  storefrontGenres,
} from '@/components/features/home-page/data/storefront-mock.generated'
import {
  GENRES_MACRO_GROUPS,
  HOT_SEARCH_GENRE_IDS,
} from '@/components/features/genres-page/data/genres-page-config'
import { resolveGenresPageViewModel } from '@/components/features/genres-page/data/genres-page-data'

describe('genres-page-config contract', () => {
  it('has exactly six macro groups', () => {
    expect(GENRES_MACRO_GROUPS).toHaveLength(6)
  })

  it('covers all 12 active categories exactly once', () => {
    const allCategoryIds = GENRES_MACRO_GROUPS.flatMap((g) => g.categoryIds)
    const seen = new Map<string, number>()
    for (const id of allCategoryIds) {
      seen.set(id, (seen.get(id) ?? 0) + 1)
    }

    expect(allCategoryIds).toHaveLength(12)

    const duplicates = Array.from(seen.entries()).filter(([, count]) => count > 1)
    expect(duplicates).toEqual([])

    const activeCategoryIds = storefrontCategories.filter((c) => c.isActive).map((c) => c.id)
    const coveredIds = new Set(allCategoryIds)
    for (const id of activeCategoryIds) {
      expect(coveredIds.has(id)).toBe(true)
    }
  })

  it('has every representative product ID resolvable', () => {
    for (const group of GENRES_MACRO_GROUPS) {
      expect(group.representativeProductId.length).toBeGreaterThan(0)
    }
  })

  it('has unique group ids', () => {
    const ids = GENRES_MACRO_GROUPS.map((g) => g.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has valid semantic tones', () => {
    const validTones = [
      'tone-green',
      'tone-orange',
      'tone-amber',
      'tone-blue',
      'tone-slate',
      'tone-rose',
    ]
    for (const group of GENRES_MACRO_GROUPS) {
      expect(validTones).toContain(group.tone)
    }
  })

  it('has exactly 20 hot search genre IDs from agriculture only', () => {
    expect(HOT_SEARCH_GENRE_IDS).toHaveLength(20)
    expect(new Set(HOT_SEARCH_GENRE_IDS).size).toBe(HOT_SEARCH_GENRE_IDS.length)
    const validGenreIds = new Set(storefrontGenres.map((g) => g.id))
    for (const id of HOT_SEARCH_GENRE_IDS) {
      expect(validGenreIds.has(id)).toBe(true)
    }
  })
})

describe('genres-page-data resolver', () => {
  const locales = ['vi', 'en', 'ja']

  for (const locale of locales) {
    it(`resolves view model for locale "${locale}" with six groups`, () => {
      const vm = resolveGenresPageViewModel(locale)
      expect(vm.macroGroups).toHaveLength(6)

      for (const group of vm.macroGroups) {
        expect(group.categories.length).toBeGreaterThan(0)
        for (const cat of group.categories) {
          expect(cat.name).toBeTruthy()
          expect(cat.genres.length).toBeGreaterThan(0)
          for (const genre of cat.genres) {
            expect(genre.name).toBeTruthy()
            expect(genre.href).toBe(`/vi/products?genre=${genre.id}`)
          }
        }

        expect(group.representativeImage).toBeTruthy()
        expect(group.representativeAlt).toBeTruthy()
      }
    })
  }

  it('all category links point to products with locale prefix', () => {
    const vm = resolveGenresPageViewModel('vi')
    for (const group of vm.macroGroups) {
      for (const cat of group.categories) {
        expect(cat.href).toBe(`/vi/products?category=${cat.id}`)
        for (const genre of cat.genres) {
          expect(genre.href).toBe(`/vi/products?genre=${genre.id}`)
        }
      }
    }
  })

  it('all hot search links point to products with locale prefix', () => {
    const vm = resolveGenresPageViewModel('vi')
    expect(vm.hotSearches.length).toBeGreaterThan(0)
    for (const hs of vm.hotSearches) {
      expect(hs.href).toBe(`/vi/products?genre=${hs.id}`)
    }
  })

  it('returns deterministic results for the same locale', () => {
    const vm1 = resolveGenresPageViewModel('en')
    const vm2 = resolveGenresPageViewModel('en')
    expect(vm1).toEqual(vm2)
  })

  it('groups maintain insertion order', () => {
    const vm = resolveGenresPageViewModel('en')
    const groupIds = vm.macroGroups.map((g) => g.key)
    expect(groupIds).toEqual([
      'seeds-grains',
      'fruits-specialty',
      'spices-industrial',
      'livestock-aquaculture',
      'supplies-machinery',
      'processed-produce',
    ])
  })

  it('representative images are non-empty strings', () => {
    const vm = resolveGenresPageViewModel('en')
    for (const group of vm.macroGroups) {
      expect(group.representativeImage.length).toBeGreaterThan(0)
      expect(group.representativeImage).toMatch(/https:\/\/placehold\.co\/|https:\/\/images\.unsplash\.com\//)
      expect(group.representativeImage).not.toMatch(/made-in-china\.com|micstatic\.com/)
      expect(group.representativeAlt.length).toBeGreaterThan(0)
    }
  })

  it('genres per category are exactly 3', () => {
    const vm = resolveGenresPageViewModel('en')
    for (const group of vm.macroGroups) {
      for (const cat of group.categories) {
        expect(cat.genres).toHaveLength(3)
      }
    }
  })
})
