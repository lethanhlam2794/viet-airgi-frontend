export interface ProductItem {
  id: string
  name: string
  slug: string
  thumbnail: string
  basePrice: number
  currency: string
}

export interface ProductFilters {
  category?: string
  search?: string
  sort?: string
  page?: number
  pageSize?: number
}

export type ProductPage = import('@/types/api').PaginatedResponse<ProductItem>
