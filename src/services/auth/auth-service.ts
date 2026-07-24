import { apiClient } from '@/services/apiClient'
import { normalizeApiError } from '@/services/normalizeApiError'
import type {
  RegisterPayload,
  RegisterData,
  VerifyOtpPayload,
  LoginPayload,
  LoginData,
  RefreshTokenPayload,
  UserProfile,
  AuthResult,
  AuthFailure,
} from './auth-types'

function toAuthError(error: unknown): AuthFailure {
  const normalized = normalizeApiError(error)
  return {
    kind: 'error' as const,
    status: normalized.status,
    message: normalized.message,
    code_message: normalized.code_message,
    errors: normalized.errors,
  }
}

function authHeader(accessToken: string) {
  return { Authorization: `Bearer ${accessToken}` }
}

export const authService = {
  async register(payload: RegisterPayload): Promise<AuthResult<RegisterData>> {
    try {
      const response = await apiClient.post('/v1/auth/register', payload)

      if (!response.data.success || !response.data.data) {
        return {
          kind: 'error',
          status: response.status,
          message: response.data.message || response.data.code_message || 'Registration failed',
          code_message: response.data.code_message,
          errors: response.data.errors,
        }
      }

      return { kind: 'success', data: response.data.data }
    } catch (error) {
      return toAuthError(error)
    }
  },

  async verifyOtp(payload: VerifyOtpPayload): Promise<AuthResult<null>> {
    try {
      const response = await apiClient.post('/v1/auth/verify-otp', payload)

      if (!response.data.success) {
        return {
          kind: 'error',
          status: response.status,
          message: response.data.message || response.data.code_message || 'OTP verification failed',
          code_message: response.data.code_message,
          errors: response.data.errors,
        }
      }

      return { kind: 'success', data: null }
    } catch (error) {
      return toAuthError(error)
    }
  },

  async login(payload: LoginPayload): Promise<AuthResult<LoginData>> {
    try {
      const response = await apiClient.post('/v1/auth/login', payload)

      if (!response.data.success || !response.data.data || !response.data.data.access_token) {
        return {
          kind: 'error',
          status: response.status,
          message: response.data.message || response.data.code_message || 'Login failed',
          code_message: response.data.code_message,
          errors: response.data.errors,
        }
      }

      return { kind: 'success', data: response.data.data }
    } catch (error) {
      return toAuthError(error)
    }
  },

  async refreshToken(payload: RefreshTokenPayload): Promise<AuthResult<LoginData>> {
    try {
      const response = await apiClient.post('/v1/auth/refresh-token', payload)

      if (!response.data.success || !response.data.data || !response.data.data.access_token) {
        return {
          kind: 'error',
          status: response.status,
          message: response.data.message || response.data.code_message || 'Token refresh failed',
          code_message: response.data.code_message,
          errors: response.data.errors,
        }
      }

      return { kind: 'success', data: response.data.data }
    } catch (error) {
      return toAuthError(error)
    }
  },

  async logout(accessToken: string): Promise<AuthResult<null>> {
    try {
      const response = await apiClient.post(
        '/v1/auth/logout',
        undefined,
        { headers: authHeader(accessToken) },
      )

      if (!response.data.success) {
        return {
          kind: 'error',
          status: response.status,
          message: response.data.message || 'Logout failed',
          code_message: response.data.code_message,
          errors: response.data.errors,
        }
      }

      return { kind: 'success', data: null }
    } catch (error) {
      return toAuthError(error)
    }
  },

  async whoami(accessToken: string): Promise<AuthResult<UserProfile>> {
    try {
      const response = await apiClient.get('/v1/auth/whoami', {
        headers: authHeader(accessToken),
      })

      if (!response.data.success || !response.data.data) {
        return {
          kind: 'error',
          status: response.status,
          message: response.data.message || 'Failed to fetch profile',
          code_message: response.data.code_message,
          errors: response.data.errors,
        }
      }

      return { kind: 'success', data: response.data.data }
    } catch (error) {
      return toAuthError(error)
    }
  },
}
