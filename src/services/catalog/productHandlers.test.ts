import { describe, it, expect } from 'vitest'
import { handleGetProducts } from './productHandlers'
import type { ProductItem } from '@/types/product'
import type { PaginatedResponse } from '@/types/api'

describe('productHandlers', () => {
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

  it('returns unwrapped data on success', () => {
    const payload: PaginatedResponse<ProductItem> = {
      items: mockItems,
      total: 1,
      page: 1,
      pageSize: 20,
      totalPages: 1,
    }

    const response = {
      data: { success: true, data: payload },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    }

    const result = handleGetProducts(response)
    expect(result).toEqual(payload)
  })

  it('throws when success is false with API message', () => {
    const response = {
      data: { success: false, message: 'Category not found' },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    }

    expect(() => handleGetProducts(response)).toThrow('Category not found')
  })

  it('throws with fallback message when no message provided', () => {
    const response = {
      data: { success: false },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    }

    expect(() => handleGetProducts(response)).toThrow('Failed to load products')
  })
})
