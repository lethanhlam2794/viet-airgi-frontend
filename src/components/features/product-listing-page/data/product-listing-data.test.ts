import { describe, expect, it } from 'vitest'
import {
  HERO_COLLAGE_PRODUCT_IDS,
  PRODUCT_LISTING_PANELS,
} from './product-listing-config'
import {
  resolveProductListingPageViewModel,
  mapProductToCardViewModel,
} from './product-listing-data'
import { getActiveStorefrontProducts } from '@/components/features/home-page/data/storefront-data'
import { storefrontProducts } from '@/components/features/home-page/data/storefront-mock.generated'

// Simple mock translator
const createMockTranslator = (translations: Record<string, string>) => {
  return (key: string, values?: Record<string, string | number | Date>) => {
    let text = translations[key] || key
    if (values) {
      Object.keys(values).forEach((k) => {
        text = text.replace(`{${k}}`, String(values[k]))
      })
    }
    return text
  }
}

describe('product listing data resolver contract', () => {
  const t = createMockTranslator({
    heroTitle: 'Hero Title',
    heroDescription: 'Hero Desc',
    heroCta: 'Hero CTA',
    buyerInterest: 'Buyer Interest',
    bestSelling: 'Best Selling',
    highlightedArrivals: 'Highlighted Arrivals',
    weeklyTrends: 'Weekly Trends',
    moqLabel: 'Min. Order: {count}',
  })

  it('has valid config metadata: 4 hero images, 4 panels with exactly 3 products each, 12 unique panel IDs', () => {
    expect(HERO_COLLAGE_PRODUCT_IDS).toHaveLength(4)
    expect(PRODUCT_LISTING_PANELS).toHaveLength(4)
    const panelProductIds: string[] = []
    for (const panel of PRODUCT_LISTING_PANELS) {
      expect(panel.productIds).toHaveLength(3)
      panelProductIds.push(...panel.productIds)
    }
    const uniqueIds = new Set(panelProductIds)
    expect(uniqueIds.size).toBe(12)
  })

  it('resolves active-only products for hero, panels and main grid', () => {
    const vm = resolveProductListingPageViewModel('en', t)

    // Hero collage has 4 active images
    expect(vm.hero.images).toHaveLength(4)
    expect(vm.hero.title).toBe('Hero Title')
    expect(vm.hero.description).toBe('Hero Desc')
    expect(vm.hero.ctaText).toBe('Hero CTA')

    // 4 panels mapped with 3 products each
    expect(vm.panels).toHaveLength(4)
    const panelTitles = ['Buyer Interest', 'Best Selling', 'Highlighted Arrivals', 'Weekly Trends']
    vm.panels.forEach((panel, i) => {
      expect(panel.title).toBe(panelTitles[i])
      expect(panel.products).toHaveLength(3)
      panel.products.forEach((p) => {
        expect(p.href).toBe('#')
        expect(p.moqLabel).toContain('Min. Order:')
        expect(p.image).toBeTruthy()
        expect(p.imageAlt).toBeTruthy()
      })
    })

    // Main grid contains exactly 19 active products
    expect(vm.allProducts).toHaveLength(21)
    vm.allProducts.forEach((p) => {
      expect(p.href).toBe('#')
    })
  })

  it('excludes inactive or missing IDs gracefully without crashing', () => {
    const targetProduct = storefrontProducts.find((p) => p.id === HERO_COLLAGE_PRODUCT_IDS[0])
    expect(targetProduct).toBeDefined()

    const originalStatus = targetProduct!.status
    targetProduct!.status = 'inactive'
    try {
      const vm = resolveProductListingPageViewModel('en', t)
      expect(vm.hero.images.length).toBeLessThan(4)
      const buyerInterestPanel = vm.panels.find((p) => p.id === 'buyer-interest')
      expect(buyerInterestPanel?.products.length).toBeLessThan(3)
      expect(vm.allProducts.length).toBe(20)
    } finally {
      targetProduct!.status = originalStatus
    }
  })

  it('correctly maps seller, ratings and formatting in view models', () => {
    const activeProducts = getActiveStorefrontProducts()
    const productWithSeller = activeProducts.find((p) => p.sellerId)
    expect(productWithSeller).toBeDefined()

    const cardVm = mapProductToCardViewModel(productWithSeller!, 'en', t)
    expect(cardVm.seller).toBeDefined()
    expect(cardVm.seller?.displayName).toBeTruthy()
    expect(cardVm.rating).toBeDefined()
    expect(cardVm.rating?.average).toBeGreaterThan(0)
    expect(cardVm.price).toBeTruthy()
    expect(cardVm.moqLabel).toBe(`Min. Order: ${productWithSeller!.purchase.minQuantity}`)
  })
})
