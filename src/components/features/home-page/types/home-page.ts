export interface HomeProduct {
  id: number | string
  title: string
  image: string
  href: string
}

export interface SectionProductConfig {
  featureId: number
  gridIds: number[]
}

export interface HomeSectionConfig {
  heroCategories: number[]
  heroBenefits: number[]
  recommendations: number[]
  trending: number[]
  manufacturingShowcase: SectionProductConfig
  consumerShowcase: SectionProductConfig
  healthShowcase: SectionProductConfig
  industryHubs: number[]
  meiAwards: number[]
  customize: number[]
  smartExpo: number[]
  supplier: number[]
  tradeShows: number[]
  hotItems: number[]
}

export interface ShowcaseData {
  featureProduct: HomeProduct
  gridProducts: HomeProduct[]
}

export type HomeLocale = 'vi' | 'en' | 'ja'

export type LocalizedHomeText = Record<HomeLocale, string>

export interface StorefrontGenre {
  id: string
  categoryId: string
  slug: string
  name: LocalizedHomeText
  href: '#'
  isActive: boolean
}

export interface StorefrontCategory {
  id: string
  slug: string
  icon: string
  name: LocalizedHomeText
  description: LocalizedHomeText
  href: '#'
  isActive: boolean
  sortOrder: number
}

export interface StorefrontSeller {
  id: string
  displayName: string
  legalName: string
  avatar: string
  location: {
    countryCode: string
    province: string
  }
  rating: number
  reviewCount: number
  responseRate: number
  yearsActive: number
  isVerified: boolean
}

export interface StorefrontProduct {
  id: string
  sellerId: string
  categoryId: string
  genreId: string
  sku: string
  slug: string
  title: LocalizedHomeText
  shortDescription: LocalizedHomeText
  images: Array<{
    id: string
    url: string
    alt: string
  }>
  price: {
    currency: 'VND'
    amount: number
    compareAtAmount: number | null
    discountPercent: number
  }
  inventory: {
    quantity: number
    reserved: number
    available: number
    status: 'in_stock' | 'low_stock' | 'out_of_stock'
    lowStockThreshold: number
  }
  purchase: {
    minQuantity: number
    maxQuantity: number
    step: number
  }
  rating: {
    average: number
    count: number
  }
  soldCount: number
  attributes: Record<string, string>
  badges: string[]
  shipping: {
    isFree: boolean
    estimatedDays: number
  }
  status: 'active' | 'inactive'
  href: '#'
}

export interface StorefrontHomeSection {
  id: string
  titleKey: string
  strategy: string
  sharedSignals?: {
    genreIds: string[]
    reason: string
  }
  productIds: string[]
}

export interface StorefrontHomeSections {
  selectedForYou: StorefrontHomeSection
  recommendedProducts: StorefrontHomeSection
  recommendationRail: StorefrontHomeSection
}

export interface HomeBannerMock {
  id: string
  image: string
  href: '#'
  eyebrow: LocalizedHomeText
  title: LocalizedHomeText
  description: LocalizedHomeText
  cta: LocalizedHomeText
  alt: LocalizedHomeText
  focalPosition: {
    x: number
    y: number
  }
  tone: 'blue' | 'green' | 'rose'
}
