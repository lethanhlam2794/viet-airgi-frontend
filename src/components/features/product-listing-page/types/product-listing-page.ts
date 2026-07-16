export interface ProductListingCardViewModel {
  id: string
  title: string
  image: string
  imageAlt: string
  price: string
  minQuantity: number
  moqLabel: string
  rating?: {
    average: number
    count: number
  }
  soldCount?: number
  seller?: {
    displayName: string
    isVerified: boolean
  }
  href: string
  categoryId?: string
  genreId?: string
}

export interface ProductListingHeroViewModel {
  title: string
  description: string
  ctaText: string
  images: string[]
}

export interface ProductInsightPanelViewModel {
  id: string
  title: string
  products: ProductListingCardViewModel[]
}

export interface ProductListingPageViewModel {
  hero: ProductListingHeroViewModel
  panels: ProductInsightPanelViewModel[]
  allProducts: ProductListingCardViewModel[]
}
