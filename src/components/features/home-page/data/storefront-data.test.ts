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
  getGenresByCategoryId,
  resolveStorefrontProducts,
  storefrontCategories,
} from '@/components/features/home-page/data/storefront-data'
import {
  PLACEHOLDER_TONES,
  PLACEHOLDER_PALETTE,
} from '@/components/features/home-page/data/storefront-visual-config'

describe('storefront mock integration', () => {
  it('resolves genres from their categoryId', () => {
    expect(storefrontCategories).toHaveLength(12)
    expect(storefrontGenres).toHaveLength(36)

    for (const category of storefrontCategories) {
      const genres = getGenresByCategoryId(category.id)
      expect(genres).toHaveLength(3)
      expect(genres.every((genre) => genre.categoryId === category.id)).toBe(true)
    }
  })

  it('resolves every home section to real products', () => {
    for (const section of Object.values(storefrontHomeSections)) {
      expect(resolveStorefrontProducts(section.productIds)).toHaveLength(section.productIds.length)
    }
  })

  it('keeps valid product, seller, genre and category relationships', () => {
    const categoryIds = new Set(storefrontCategories.map((category) => category.id))
    const genresById = new Map(storefrontGenres.map((genre) => [genre.id, genre]))
    const sellerIds = new Set(storefrontSellers.map((seller) => seller.id))

    for (const product of storefrontProducts) {
      expect(categoryIds.has(product.categoryId)).toBe(true)
      expect(genresById.get(product.genreId)?.categoryId).toBe(product.categoryId)
      expect(sellerIds.has(product.sellerId)).toBe(true)
      expect(product.href).toBe('#')
    }
  })

  it('provides carousel banners from the same generated fixture', () => {
    expect(storefrontBanners).toHaveLength(3)
    expect(storefrontBanners.every((banner) => banner.href === '#')).toBe(true)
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
