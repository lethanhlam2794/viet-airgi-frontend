import type { ApiResponse, PaginatedResponse } from '@/types/api'
import type { ProductItem } from '@/types/product'
import type { AxiosResponse } from 'axios'

export function handleGetProducts(
  response: AxiosResponse<ApiResponse<PaginatedResponse<ProductItem>>>,
): PaginatedResponse<ProductItem> {
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || 'Failed to load products')
  }

  return response.data.data
}
