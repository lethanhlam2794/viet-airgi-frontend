import { baseApi } from '../base-api'
import { productService } from '@/services/catalog/productService'
import { handleGetProducts } from '@/services/catalog/productHandlers'
import { normalizeApiError } from '@/services/normalizeApiError'
import type { ProductFilters, ProductItem } from '@/types/product'
import type { PaginatedResponse } from '@/types/api'

export const productApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getProducts: build.query<PaginatedResponse<ProductItem>, ProductFilters>({
      async queryFn(filters) {
        try {
          const response = await productService.getProducts(filters)
          return { data: handleGetProducts(response) }
        } catch (error) {
          return { error: normalizeApiError(error) }
        }
      },
      providesTags: (result) =>
        result
          ? [
              ...result.items.map(({ id }) => ({ type: 'Product' as const, id })),
              { type: 'Product', id: 'LIST' },
            ]
          : [{ type: 'Product', id: 'LIST' }],
    }),
  }),
})

export const { useGetProductsQuery } = productApi
