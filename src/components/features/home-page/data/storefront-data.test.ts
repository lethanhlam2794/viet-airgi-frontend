import { describe, expect, it } from 'vitest'
import {
  storefrontBanners,
  storefrontGenres,
  storefrontHomeSections,
  storefrontProducts,
  storefrontSellers,
} from '@/components/features/home-page/data/storefront-mock.generated'
import {
  createPlaceholderImageUrl,
  getActiveSortedCategories,
  getActiveStorefrontProducts,
  getGenresByCategoryId,
  resolveStorefrontProducts,
  storefrontCategories,
} from '@/components/features/home-page/data/storefront-data'
import {
  PLACEHOLDER_TONES,
  PLACEHOLDER_PALETTE,
} from '@/components/features/home-page/data/storefront-visual-config'

describe('storefront mock integration', () => {
  it('has correct cardinality: 12 categories, 36 genres, 19 products', () => {
    expect(storefrontCategories).toHaveLength(12)
    expect(storefrontGenres).toHaveLength(36)
    expect(storefrontProducts).toHaveLength(19)
    expect(storefrontSellers).toHaveLength(6)
    expect(storefrontBanners).toHaveLength(3)
  })

  it('resolves exactly 3 active genres per category', () => {
    for (const category of storefrontCategories) {
      const genres = getGenresByCategoryId(category.id)
      expect(genres).toHaveLength(3)
      expect(genres.every((genre) => genre.categoryId === category.id)).toBe(true)
    }
  })

  it('resolves section product rails to real products', () => {
    const rails = [
      storefrontHomeSections.selectedForYou,
      storefrontHomeSections.recommendedProducts,
      storefrontHomeSections.recommendationRail,
    ]
    for (const section of rails) {
      expect(resolveStorefrontProducts(section.productIds)).toHaveLength(section.productIds.length)
    }
  })

  it('resolves hero benefits if configured', () => {
    if (storefrontHomeSections.heroBenefits) {
      const products = resolveStorefrontProducts(storefrontHomeSections.heroBenefits.productIds)
      expect(products.length).toBeGreaterThan(0)
    }
  })

  it('keeps valid product, seller, genre and category relationships', () => {
    const categoryIds = new Set(getActiveSortedCategories().map((c) => c.id))
    const genresById = new Map(storefrontGenres.map((genre) => [genre.id, genre]))
    const sellerIds = new Set(storefrontSellers.map((seller) => seller.id))

    for (const product of storefrontProducts) {
      expect(categoryIds.has(product.categoryId)).toBe(true)
      expect(genresById.get(product.genreId)?.categoryId).toBe(product.categoryId)
      expect(sellerIds.has(product.sellerId)).toBe(true)
      expect(product.href).toBe('#')
    }
  })

  it('all categories are active and sorted by sortOrder', () => {
    const sorted = getActiveSortedCategories()
    expect(sorted).toHaveLength(12)
    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i].sortOrder).toBeGreaterThanOrEqual(sorted[i - 1].sortOrder)
    }
  })

  it('provides carousel banners from the same generated fixture', () => {
    expect(storefrontBanners).toHaveLength(3)
    expect(storefrontBanners.every((banner) => banner.href === '#')).toBe(true)
  })

  it('resolves active storefront products as copied array with placeholder images', () => {
    const products = getActiveStorefrontProducts()
    expect(products).toHaveLength(21)
    expect(products.every((p) => p.status === 'active')).toBe(true)
    expect(products[0]).not.toBe(storefrontProducts[0])
    
    const { images, ...pRest } = products[0]
    const { images: mockImages, ...mockRest } = storefrontProducts[0]
    expect(pRest).toEqual(mockRest)
    expect(images[0].url).toContain('https://placehold.co/')
  })
})

describe('createPlaceholderImageUrl tones', () => {
  it('generates exact URL for every defined tone', () => {
    for (const tone of PLACEHOLDER_TONES) {
      const { background, foreground } = PLACEHOLDER_PALETTE[tone]
      const url = createPlaceholderImageUrl(400, 300, 'Test', tone)
      expect(url).toBe(
        `https://placehold.co/400x300/${background}/${foreground}.png?text=Test`,
      )
    }
  })

  it('defaults to product-thumb tone', () => {
    const url = createPlaceholderImageUrl(200, 200, 'Default')
    expect(url).toBe('https://placehold.co/200x200/f1f5f9/475569.png?text=Default')
  })

  it('encodes special characters in text', () => {
    const url = createPlaceholderImageUrl(100, 100, 'Hello World & More', 'easy-sourcing')
    expect(url).toBe(
      'https://placehold.co/100x100/e4e7eb/475569.png?text=Hello%20World%20%26%20More',
    )
  })

  it('always uses .png extension', () => {
    for (const tone of PLACEHOLDER_TONES) {
      const url = createPlaceholderImageUrl(10, 10, 'x', tone)
      expect(url).toContain('.png?text=')
    }
  })
})
