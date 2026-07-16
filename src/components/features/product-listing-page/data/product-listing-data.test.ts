import { describe, expect, it } from 'vitest'
import { storefrontGenres } from '@/components/features/home-page/data/storefront-mock.generated'
import { resolveProductListingViewModel } from '@/components/features/product-listing-page/data/product-listing-data'

describe('product-listing-data', () => {
  const locales = ['vi', 'en', 'ja'] as const

  for (const locale of locales) {
    it(`resolves at least 4 products per active genre (${locale})`, () => {
      const activeGenres = storefrontGenres.filter((g) => g.isActive)
      for (const genre of activeGenres) {
        const vm = resolveProductListingViewModel({ genreId: genre.id }, locale)
        expect(vm.products.length).toBeGreaterThanOrEqual(4)
        expect(vm.emptyReason).toBeNull()
      }
    })

    it(`returns empty state for invalid genre (${locale})`, () => {
      const vm = resolveProductListingViewModel({ genreId: 'genre-nonexistent' }, locale)
      expect(vm.products).toHaveLength(0)
      expect(vm.emptyReason).toBe('genre_not_found')
    })

    it(`all products in genre result match the right genre (${locale})`, () => {
      const activeGenres = storefrontGenres.filter((g) => g.isActive)
      for (const genre of activeGenres) {
        const vm = resolveProductListingViewModel({ genreId: genre.id }, locale)
        for (const p of vm.products) {
          expect(p.genreId).toBe(genre.id)
        }
      }
    })
  }

  it('two different genres return non-overlapping product IDs', () => {
    const activeGenres = storefrontGenres.filter((g) => g.isActive)
    for (let i = 0; i < Math.min(activeGenres.length, 36); i++) {
      for (let j = i + 1; j < Math.min(activeGenres.length, 36); j++) {
        const vm1 = resolveProductListingViewModel({ genreId: activeGenres[i].id }, 'en')
        const vm2 = resolveProductListingViewModel({ genreId: activeGenres[j].id }, 'en')
        const ids1 = new Set(vm1.products.map((p) => p.id))
        for (const p of vm2.products) {
          expect(ids1.has(p.id)).toBe(false)
        }
      }
    }
  })

  it('no duplicate product IDs in a single genre result', () => {
    const activeGenres = storefrontGenres.filter((g) => g.isActive)
    for (const genre of activeGenres) {
      const vm = resolveProductListingViewModel({ genreId: genre.id }, 'en')
      const ids = vm.products.map((p) => p.id)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })

  it('invalid category returns empty state', () => {
    const vm = resolveProductListingViewModel({ categoryId: 'cat-nonexistent' }, 'en')
    expect(vm.products).toHaveLength(0)
  })

  it('genre not belonging to specified category returns empty', () => {
    const vm = resolveProductListingViewModel(
      { genreId: 'genre-rice-seeds', categoryId: 'cat-rice-grains' },
      'en',
    )
    expect(vm.emptyReason).toBe('genre_category_mismatch')
    expect(vm.products).toHaveLength(0)
  })

  it('category filter returns all products belonging to that category', () => {
    const vm = resolveProductListingViewModel({ categoryId: 'cat-seeds-seedlings' }, 'en')
    expect(vm.products.length).toBeGreaterThanOrEqual(12)
    for (const p of vm.products) {
      const genre = storefrontGenres.find((g) => g.id === p.genreId)
      expect(genre?.categoryId).toBe('cat-seeds-seedlings')
    }
  })

  it('deterministic: same input always returns same order', () => {
    const vm1 = resolveProductListingViewModel({ genreId: 'genre-rice-products' }, 'en')
    const vm2 = resolveProductListingViewModel({ genreId: 'genre-rice-products' }, 'en')
    expect(vm1).toEqual(vm2)
  })

  it('returns localized titles', () => {
    const vmVi = resolveProductListingViewModel({ genreId: 'genre-rice-products' }, 'vi')
    const vmEn = resolveProductListingViewModel({ genreId: 'genre-rice-products' }, 'en')
    expect(vmVi.products.length).toBe(vmEn.products.length)
    expect(vmVi.genreName).not.toBe(vmEn.genreName)
  })

  it('genre name matches the selected genre', () => {
    const vm = resolveProductListingViewModel({ genreId: 'genre-coffee-products' }, 'en')
    expect(vm.genreName).toBe('Coffee Products')
  })

  it('unfiltered view returns all active products', () => {
    const vm = resolveProductListingViewModel({}, 'en')
    expect(vm.products.length).toBeGreaterThanOrEqual(144)
  })
})
