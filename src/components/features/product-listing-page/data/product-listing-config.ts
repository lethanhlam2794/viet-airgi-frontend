export interface PanelConfig {
  id: string
  titleKey: string
  productIds: string[]
}

export const HERO_COLLAGE_PRODUCT_IDS = [
  'prod-st25-rice-seed-10kg',
  'prod-cat-chu-mango-5kg',
  'prod-arabica-coffee-500g',
  'prod-centrifugal-water-pump',
] as const

export const PRODUCT_LISTING_PANELS: PanelConfig[] = [
  {
    id: 'buyer-interest',
    titleKey: 'buyerInterest',
    productIds: [
      'prod-st25-rice-seed-10kg',
      'prod-cat-chu-mango-5kg',
      'prod-arabica-coffee-500g',
    ],
  },
  {
    id: 'best-selling',
    titleKey: 'bestSelling',
    productIds: [
      'prod-st25-rice-5kg',
      'prod-black-pepper-500g',
      'prod-roasted-cashew-500g',
    ],
  },
  {
    id: 'highlighted-arrivals',
    titleKey: 'highlightedArrivals',
    productIds: [
      'prod-vannamei-shrimp-seed',
      'prod-organic-microbial-fertilizer-25kg',
      'prod-biopesticide-1l',
    ],
  },
  {
    id: 'weekly-trends',
    titleKey: 'weeklyTrends',
    productIds: [
      'prod-centrifugal-water-pump',
      'prod-dried-mango-250g',
      'prod-dalat-baby-vegetables-3kg',
    ],
  },
]
