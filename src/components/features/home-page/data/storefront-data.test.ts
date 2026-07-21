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
  getGenresByCategoryId,
  getSellerById,
  resolveStorefrontProducts,
  storefrontCategories,
  getActiveProductBySlug,
  getCategoryById,
  getGenreById,
} from '@/components/features/home-page/data/storefront-data'
import {
  PLACEHOLDER_TONES,
  PLACEHOLDER_PALETTE,
} from '@/components/features/home-page/data/storefront-visual-config'

describe('storefront mock integration', () => {
  it('has correct cardinality: 12 categories, 36 genres', () => {
    expect(storefrontCategories).toHaveLength(12)
    expect(storefrontGenres).toHaveLength(36)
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

  it('adapts legacy seller avatars to visual placeholders', () => {
    for (const seller of storefrontSellers) {
      const resolvedSeller = getSellerById(seller.id)
      expect(resolvedSeller?.avatar).toContain('https://placehold.co/')
      expect(resolvedSeller?.avatar).not.toMatch(/made-in-china\.com|micstatic\.com/)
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

  it('has at least 4 active products per active genre', () => {
    const activeGenres = storefrontGenres.filter((g) => g.isActive)
    expect(activeGenres).toHaveLength(36)

    for (const genre of activeGenres) {
      const products = storefrontProducts.filter(
        (p) => p.genreId === genre.id && p.status === 'active',
      )
      expect(
        products.length,
        `Genre ${genre.id} needs >= 4 active products`,
      ).toBeGreaterThanOrEqual(4)
    }
  })

  it('has globally unique product id, sku, and slug', () => {
    const ids = new Set<string>()
    const skus = new Set<string>()
    const slugs = new Set<string>()

    for (const product of storefrontProducts) {
      expect(ids.has(product.id), `Duplicate id: ${product.id}`).toBe(false)
      ids.add(product.id)

      if (product.sku) {
        expect(skus.has(product.sku), `Duplicate sku: ${product.sku}`).toBe(false)
        skus.add(product.sku)
      }

      if (product.slug) {
        expect(slugs.has(product.slug), `Duplicate slug: ${product.slug}`).toBe(false)
        slugs.add(product.slug)
      }
    }
  })

  it('has unique localized title and primary image within each genre', () => {
    const activeGenres = storefrontGenres.filter((g) => g.isActive)

    for (const genre of activeGenres) {
      const products = storefrontProducts.filter(
        (p) => p.genreId === genre.id && p.status === 'active',
      )
      const viTitles = new Set<string>()
      const enTitles = new Set<string>()
      const jaTitles = new Set<string>()
      const images = new Set<string>()

      for (const product of products) {
        const viNorm = product.title.vi.trim().toLowerCase()
        expect(viTitles.has(viNorm), `Duplicate vi title in ${genre.id}: ${product.title.vi}`).toBe(
          false,
        )
        viTitles.add(viNorm)

        const enNorm = product.title.en.trim().toLowerCase()
        expect(enTitles.has(enNorm), `Duplicate en title in ${genre.id}: ${product.title.en}`).toBe(
          false,
        )
        enTitles.add(enNorm)

        const jaNorm = product.title.ja.trim().toLowerCase()
        expect(jaTitles.has(jaNorm), `Duplicate ja title in ${genre.id}: ${product.title.ja}`).toBe(
          false,
        )
        jaTitles.add(jaNorm)

        if (product.images?.[0]?.url) {
          expect(
            images.has(product.images[0].url),
            `Duplicate primary image in ${genre.id} for ${product.id}`,
          ).toBe(false)
          images.add(product.images[0].url)
        }
      }
    }
  })

  it('genre products do not intersect with products of other genres', () => {
    const activeGenres = storefrontGenres.filter((g) => g.isActive)
    for (let i = 0; i < activeGenres.length; i++) {
      const idsA = new Set(
        storefrontProducts
          .filter((p) => p.genreId === activeGenres[i].id && p.status === 'active')
          .map((p) => p.id),
      )
      for (let j = i + 1; j < activeGenres.length; j++) {
        const idsB = storefrontProducts
          .filter((p) => p.genreId === activeGenres[j].id && p.status === 'active')
          .map((p) => p.id)
        for (const id of idsB) {
          expect(
            idsA.has(id),
            `Product ${id} appears in both ${activeGenres[i].id} and ${activeGenres[j].id}`,
          ).toBe(false)
        }
      }
    }
  })
})

describe('createPlaceholderImageUrl tones', () => {
  it('generates exact URL for every defined tone', () => {
    for (const tone of PLACEHOLDER_TONES) {
      const { background, foreground } = PLACEHOLDER_PALETTE[tone]
      const url = createPlaceholderImageUrl(400, 300, 'Test', tone)
      expect(url).toBe(`https://placehold.co/400x300/${background}/${foreground}.png?text=Test`)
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

describe('storefront-data new selectors', () => {
  it('resolves active product by slug', () => {
    const activeProducts = storefrontProducts.filter((p) => p.status === 'active')
    expect(activeProducts.length).toBeGreaterThan(0)
    const targetProduct = activeProducts[0]
    const resolved = getActiveProductBySlug(targetProduct.slug, 'en')
    expect(resolved).toBeDefined()
    expect(resolved?.id).toBe(targetProduct.id)
    expect(resolved?.images[0].url).toMatch(/https:\/\/placehold\.co\/|https:\/\/images\.unsplash\.com\//)
  })

  it('returns undefined for nonexistent or inactive slug', () => {
    expect(getActiveProductBySlug('non-existent-slug')).toBeUndefined()

    const inactiveProducts = storefrontProducts.filter((p) => p.status === 'inactive')
    if (inactiveProducts.length > 0) {
      expect(getActiveProductBySlug(inactiveProducts[0].slug)).toBeUndefined()
    }
  })

  it('resolves category by ID', () => {
    const category = storefrontCategories[0]
    const resolved = getCategoryById(category.id)
    expect(resolved).toBeDefined()
    expect(resolved?.id).toBe(category.id)
  })

  it('returns undefined for nonexistent category ID', () => {
    expect(getCategoryById('nonexistent-category')).toBeUndefined()
  })

  it('resolves genre by ID', () => {
    const genre = storefrontGenres[0]
    const resolved = getGenreById(genre.id)
    expect(resolved).toBeDefined()
    expect(resolved?.id).toBe(genre.id)
  })

  it('returns undefined for nonexistent genre ID', () => {
    expect(getGenreById('nonexistent-genre')).toBeUndefined()
  })
})
