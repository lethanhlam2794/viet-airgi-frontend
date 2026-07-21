import { describe, expect, it } from 'vitest'
import { resolveProductDetailPageViewModel } from './product-detail-data'
import { getActiveStorefrontProducts } from '@/components/features/home-page/data/storefront-data'

describe('product-detail-data resolver', () => {
  const locales = ['vi', 'en', 'ja'] as const
  const testSlug = 'may-bom-ly-tam-tuoi-tieu-15kw'

  it('resolves the standard test product fixture for all locales', () => {
    for (const locale of locales) {
      const vm = resolveProductDetailPageViewModel(testSlug, locale)
      expect(vm).toBeDefined()
      expect(vm?.slug).toBe(testSlug)
      expect(vm?.title).toBeDefined()
      expect(vm?.breadcrumbs).toHaveLength(3)
      expect(vm?.gallery).toHaveLength(1) // Fixture has single image
      expect(vm?.price).toBeDefined()
      expect(vm?.seller).toBeDefined()
      expect(vm?.relatedProducts.length).toBeGreaterThan(0)
    }
  })

  it('returns undefined for nonexistent/inactive slugs', () => {
    const vm = resolveProductDetailPageViewModel('non-existent-slug-12345', 'en')
    expect(vm).toBeUndefined()
  })

  it('resolves correct localized breadcrumb labels', () => {
    const vmVi = resolveProductDetailPageViewModel(testSlug, 'vi')
    expect(vmVi?.breadcrumbs[0].label).toBe('Trang chủ')
    expect(vmVi?.breadcrumbs[1].label).toBe('Sản phẩm')

    const vmEn = resolveProductDetailPageViewModel(testSlug, 'en')
    expect(vmEn?.breadcrumbs[0].label).toBe('Home')
    expect(vmEn?.breadcrumbs[1].label).toBe('Products')

    const vmJa = resolveProductDetailPageViewModel(testSlug, 'ja')
    expect(vmJa?.breadcrumbs[0].label).toBe('ホーム')
    expect(vmJa?.breadcrumbs[1].label).toBe('製品')
  })

  it('only exposes placehold.co or unsplash.com images and no Made-in-China hosts', () => {
    const vm = resolveProductDetailPageViewModel(testSlug, 'en')
    expect(vm).toBeDefined()

    // Check main gallery images
    for (const img of vm!.gallery) {
      expect(img.url).toMatch(/https:\/\/placehold\.co\/|https:\/\/images\.unsplash\.com\//)
      expect(img.url).not.toMatch(/made-in-china\.com|micstatic\.com/)
    }

    // Check seller avatar
    expect(vm!.seller.avatar).toMatch(/https:\/\/placehold\.co\/|https:\/\/images\.unsplash\.com\//)
    expect(vm!.seller.avatar).not.toMatch(/made-in-china\.com|micstatic\.com/)

    // Check related products
    for (const rel of vm!.relatedProducts) {
      expect(rel.image).toMatch(/https:\/\/placehold\.co\/|https:\/\/images\.unsplash\.com\//)
      expect(rel.image).not.toMatch(/made-in-china\.com|micstatic\.com/)
    }
  })

  it('excludes current product from related products and orders them correctly', () => {
    const vm = resolveProductDetailPageViewModel(testSlug, 'en')
    expect(vm).toBeDefined()

    // Check exclusion
    const currentId = vm!.id
    const hasCurrentInRelated = vm!.relatedProducts.some((r) => r.id === currentId)
    expect(hasCurrentInRelated).toBe(false)

    // Check ordering: same genre should rank higher or equal to same category, which ranks higher than other
    let lastScore = 4
    for (const rel of vm!.relatedProducts) {
      let currentScore = 1
      if (rel.genreId === 'genre-irrigation-equipment') {
        currentScore = 3
      } else if (rel.categoryId === 'cat-machinery-equipment') {
        currentScore = 2
      }
      expect(currentScore).toBeLessThanOrEqual(lastScore)
      lastScore = currentScore
    }
  })

  it('resolves localized detail page href for related products', () => {
    const vm = resolveProductDetailPageViewModel(testSlug, 'vi')
    expect(vm).toBeDefined()
    for (const rel of vm!.relatedProducts) {
      expect(rel.href).toMatch(/^\/vi\/products\//)
    }
  })

  it('can resolve detail for all active products in the storefront catalog', () => {
    const activeProducts = getActiveStorefrontProducts('en')
    expect(activeProducts.length).toBeGreaterThan(0)
    for (const product of activeProducts) {
      const vm = resolveProductDetailPageViewModel(product.slug, 'en')
      expect(vm, `Failed to resolve active product with slug: ${product.slug}`).toBeDefined()
      expect(vm?.id).toBe(product.id)
    }
  })
})
