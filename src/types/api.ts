export interface ApiError {
  status: number
  message: string
  code?: string
  code_message?: string
  errors?: Record<string, string[]>
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
