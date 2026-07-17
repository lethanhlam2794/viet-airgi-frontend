import type { ProductListingCardViewModel } from '@/components/features/product-listing-page/types/product-listing-page'

export interface BreadcrumbItem {
  label: string
  href?: string
}

export interface ProductMediaImage {
  id: string
  url: string
  alt: string
}

export interface ProductDetailSpecificationRow {
  label: string
  value: string
}

export interface ProductDetailSellerViewModel {
  id: string
  displayName: string
  avatar: string
  location: string
  rating: number
  reviewCount: number
  responseRate: number
  yearsActive: number
  isVerified: boolean
}

export interface ProductDetailPageViewModel {
  id: string
  slug: string
  sku: string
  title: string
  shortDescription: string

  breadcrumbs: BreadcrumbItem[]
  gallery: ProductMediaImage[]

  price: string
  compareAtPrice: string | null
  discountPercent: number

  rating: {
    average: number
    count: number
  }
  soldCount: number
  unit: string

  purchase: {
    minQuantity: number
    maxQuantity: number
    step: number
  }

  inventory: {
    available: number
    status: 'in_stock' | 'low_stock' | 'out_of_stock'
    statusLabel: string
  }

  shipping: {
    isFree: boolean
    estimatedDays: number
    label: string
  }

  specifications: ProductDetailSpecificationRow[]
  seller: ProductDetailSellerViewModel
  relatedProducts: ProductListingCardViewModel[]
}
