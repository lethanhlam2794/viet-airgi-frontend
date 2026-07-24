import type { ApiError } from '@/types/api'
import { isAxiosError } from 'axios'

export function normalizeApiError(error: unknown): ApiError {
  if (isAxiosError(error)) {
    return {
      status: error.response?.status ?? 0,
      message: error.response?.data?.message ?? error.message ?? 'Network error',
      code: error.response?.data?.code,
      code_message: error.response?.data?.code_message,
      errors: error.response?.data?.errors,
    }
  }

  if (error instanceof Error) {
    return { status: 0, message: error.message }
  }

  return { status: 0, message: 'An unexpected error occurred' }
}
