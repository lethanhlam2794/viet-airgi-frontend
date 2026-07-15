import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react'
import type { ApiError } from '@/types/api'

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fakeBaseQuery<ApiError>(),
  tagTypes: ['Product', 'Cart', 'Order', 'Account'],
  endpoints: () => ({}),
})
