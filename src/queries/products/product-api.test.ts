import { describe, it, expect, vi, beforeEach } from 'vitest'
import { productApi } from './product-api'
import type { ProductItem } from '@/types/product'
import type { PaginatedResponse } from '@/types/api'
import { makeStore } from '@/store/store'

vi.mock('@/services/catalog/productService', () => ({
  productService: {
    getProducts: vi.fn(),
  },
}))

import { productService } from '@/services/catalog/productService'

describe('productApi', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns product data on success (service → handler → query)', async () => {
    const mockItems: ProductItem[] = [
      {
        id: '1',
        name: 'Product A',
        slug: 'product-a',
        thumbnail: '',
        basePrice: 100,
        currency: 'VND',
      },
    ]

    const mockResponse: PaginatedResponse<ProductItem> = {
      items: mockItems,
      total: 1,
      page: 1,
      pageSize: 20,
      totalPages: 1,
    }

    vi.mocked(productService.getProducts).mockResolvedValueOnce({
      data: { success: true, data: mockResponse },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    })

    const store = makeStore()

    const result = await store.dispatch(productApi.endpoints.getProducts.initiate({}))

    expect(result.data).toEqual(mockResponse)
    expect(result.error).toBeUndefined()
  })

  it('returns normalized error when handler rejects', async () => {
    vi.mocked(productService.getProducts).mockResolvedValueOnce({
      data: { success: false, message: 'Out of stock' },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    })

    const store = makeStore()

    const result = await store.dispatch(productApi.endpoints.getProducts.initiate({}))

    expect(result.data).toBeUndefined()
    expect(result.error).toBeDefined()
  })

  it('returns normalized error when service transport fails', async () => {
    const error = new Error('Network failure')
    vi.mocked(productService.getProducts).mockRejectedValueOnce(error)

    const store = makeStore()

    const result = await store.dispatch(productApi.endpoints.getProducts.initiate({}))

    expect(result.data).toBeUndefined()
    expect(result.error).toBeDefined()
  })

  it('exports the generated query hook and endpoint', () => {
    const { useGetProductsQuery } = productApi
    expect(useGetProductsQuery).toBeDefined()
    expect(typeof useGetProductsQuery).toBe('function')
    expect(productApi.endpoints.getProducts).toBeDefined()
  })
})
