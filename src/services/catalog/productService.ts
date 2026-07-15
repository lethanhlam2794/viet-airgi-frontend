import { apiClient } from '../apiClient'
import type { ApiResponse, PaginatedResponse } from '@/types/api'
import type { ProductFilters, ProductItem } from '@/types/product'

export const productService = {
  getProducts(filters: ProductFilters) {
    return apiClient.get<ApiResponse<PaginatedResponse<ProductItem>>>('/products', {
      params: filters,
    })
  },
}
