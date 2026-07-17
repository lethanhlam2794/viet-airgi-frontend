import { apiClient } from '@/services/apiClient'
import { normalizeApiError } from '@/services/normalizeApiError'
import type {
  RegisterPayload,
  RegisterResponse,
  RegisterData,
  VerifyOtpPayload,
  VerifyOtpResponse,
  VerifyOtpData,
  LoginPayload,
  LoginResponse,
  LoginData,
  AuthResult,
} from './auth-types'

function toAuthError(error: unknown) {
  const normalized = normalizeApiError(error)
  return {
    kind: 'error' as const,
    status: normalized.status,
    message: normalized.message,
    code_message: normalized.code_message,
  }
}

export const authService = {
  async register(payload: RegisterPayload): Promise<AuthResult<RegisterData>> {
    try {
      const response = await apiClient.post<RegisterResponse>('/api/v1/auth/register', payload)

      if (!response.data.success || !response.data.data) {
        return {
          kind: 'error',
          status: response.status,
          message: response.data.message || response.data.code_message || 'Registration failed',
          code_message: response.data.code_message,
        }
      }

      return { kind: 'success', data: response.data.data }
    } catch (error) {
      return toAuthError(error)
    }
  },

  async verifyOtp(payload: VerifyOtpPayload): Promise<AuthResult<VerifyOtpData>> {
    try {
      const response = await apiClient.post<VerifyOtpResponse>('/api/v1/auth/verify-otp', payload)

      if (!response.data.success || !response.data.data) {
        return {
          kind: 'error',
          status: response.status,
          message: response.data.message || response.data.code_message || 'OTP verification failed',
          code_message: response.data.code_message,
        }
      }

      return { kind: 'success', data: response.data.data }
    } catch (error) {
      return toAuthError(error)
    }
  },

  async login(payload: LoginPayload): Promise<AuthResult<LoginData>> {
    try {
      const response = await apiClient.post<LoginResponse>('/api/v1/auth/login', payload)

      if (!response.data.success || !response.data.data || !response.data.data.access_token) {
        return {
          kind: 'error',
          status: response.status,
          message: response.data.message || response.data.code_message || 'Login failed',
          code_message: response.data.code_message,
        }
      }

      return { kind: 'success', data: response.data.data }
    } catch (error) {
      return toAuthError(error)
    }
  },
}
