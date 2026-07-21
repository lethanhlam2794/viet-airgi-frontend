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
    const limit = Math.min(activeGenres.length, 36)
    const resolvedVMs = activeGenres
      .slice(0, limit)
      .map((g) => resolveProductListingViewModel({ genreId: g.id }, 'en'))
    for (let i = 0; i < limit; i++) {
      const ids1 = new Set(resolvedVMs[i].products.map((p) => p.id))
      for (let j = i + 1; j < limit; j++) {
        for (const p of resolvedVMs[j].products) {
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

  it('returns visual placeholders instead of Made-in-China product images', () => {
    for (const filter of [
      { genreId: 'genre-rice-products' },
      { categoryId: 'cat-seeds-seedlings' },
      {},
    ]) {
      const vm = resolveProductListingViewModel(filter, 'en')
      expect(vm.products.length).toBeGreaterThan(0)
      for (const product of vm.products) {
        expect(product.image).toMatch(/https:\/\/placehold\.co\/|https:\/\/images\.unsplash\.com\//)
        expect(product.image).not.toMatch(/made-in-china\.com|micstatic\.com/)
      }
    }
  })

  it('resolves featured sections with up to 3 products', () => {
    const vm = resolveProductListingViewModel({ genreId: 'genre-rice-products' }, 'en')
    expect(vm.trendingProducts.length).toBeLessThanOrEqual(3)
    expect(vm.bestSellingProducts.length).toBeLessThanOrEqual(3)
    expect(vm.newArrivalProducts.length).toBeLessThanOrEqual(3)
    expect(vm.growthProducts.length).toBeLessThanOrEqual(3)

    // Check that items contain formatted pricing, MOQ, and correct units
    for (const p of vm.trendingProducts) {
      expect(p.priceFormatted).toBeDefined()
      expect(p.minQuantity).toBeGreaterThanOrEqual(1)
      expect(p.unit).toBeDefined()
      expect(p.soldCount).toBeDefined()
      expect(p.ratingCount).toBeDefined()
      expect(p.ratingAverage).toBeDefined()
    }
  })

  it('resolves categoryName and description when categoryId or genreId filter is active', () => {
    const vmGenre = resolveProductListingViewModel({ genreId: 'genre-rice-products' }, 'en')
    expect(vmGenre.categoryName).toBe('Rice & Grains')
    expect(vmGenre.description).toBeDefined()

    const vmCategory = resolveProductListingViewModel({ categoryId: 'cat-seeds-seedlings' }, 'en')
    expect(vmCategory.categoryName).toBe('Seeds & Seedlings')
    expect(vmCategory.description).toBeDefined()
  })

  it('resolves localized detail page href for listing products', () => {
    const vmVi = resolveProductListingViewModel({ genreId: 'genre-rice-products' }, 'vi')
    expect(vmVi.products[0].href).toMatch(/^\/vi\/products\//)

    const vmEn = resolveProductListingViewModel({ genreId: 'genre-rice-products' }, 'en')
    expect(vmEn.products[0].href).toMatch(/^\/vi\/products\//)
  })
})
