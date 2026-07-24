import { describe, it, expect, vi, beforeEach } from 'vitest'
import { authService } from './auth-service'
import { apiClient } from '@/services/apiClient'

vi.mock('@/services/apiClient', () => ({
  apiClient: {
    post: vi.fn(),
    get: vi.fn(),
  },
}))

const mockedPost = vi.mocked(apiClient.post)
const mockedGet = vi.mocked(apiClient.get)

describe('authService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('register', () => {
    const payload = {
      email: 'user@example.com',
      password: 'P@ssw0rd123',
      fullName: 'Nguyen Van A',
      phone: '0901234567',
    }

    it('returns success with data when register succeeds', async () => {
      mockedPost.mockResolvedValueOnce({
        status: 201,
        data: {
          success: true,
          data: {
            user_id: 'usr_8f3a2c',
            email: 'user@example.com',
            activation_required: true,
            otp_expires_in: 300,
            countryCode: 'VN',
          },
        },
      })

      const result = await authService.register(payload)

      expect(result.kind).toBe('success')
      if (result.kind === 'success') {
        expect(result.data.user_id).toBe('usr_8f3a2c')
        expect(result.data.activation_required).toBe(true)
        expect(result.data.countryCode).toBe('VN')
      }
      expect(mockedPost).toHaveBeenCalledWith('/v1/auth/register', payload)
    })

    it('returns error when success is false', async () => {
      mockedPost.mockResolvedValueOnce({
        status: 409,
        data: {
          success: false,
          code_message: 'EMAIL_ALREADY_EXISTS',
          message: 'Email already registered',
        },
      })

      const result = await authService.register(payload)

      expect(result.kind).toBe('error')
      if (result.kind === 'error') {
        expect(result.code_message).toBe('EMAIL_ALREADY_EXISTS')
        expect(result.status).toBe(409)
      }
    })

    it('returns error when data is missing from success response', async () => {
      mockedPost.mockResolvedValueOnce({
        status: 200,
        data: {
          success: true,
        },
      })

      const result = await authService.register(payload)

      expect(result.kind).toBe('error')
    })

    it('returns error on network failure', async () => {
      mockedPost.mockRejectedValueOnce(new Error('Network Error'))

      const result = await authService.register(payload)

      expect(result.kind).toBe('error')
      if (result.kind === 'error') {
        expect(result.message).toBe('Network Error')
      }
    })

    it('returns errors field from validation failures', async () => {
      mockedPost.mockResolvedValueOnce({
        status: 400,
        data: {
          success: false,
          message: 'Validation failed',
          errors: { email: ['email must be an email'] },
        },
      })

      const result = await authService.register(payload)

      expect(result.kind).toBe('error')
      if (result.kind === 'error') {
        expect(result.errors).toEqual({ email: ['email must be an email'] })
      }
    })
  })

  describe('verifyOtp', () => {
    const payload = {
      email: 'user@example.com',
      otp: '123456',
      purpose: 'account_activation' as const,
    }

    it('returns success with null data when OTP is verified', async () => {
      mockedPost.mockResolvedValueOnce({
        status: 200,
        data: {
          success: true,
          data: null,
        },
      })

      const result = await authService.verifyOtp(payload)

      expect(result.kind).toBe('success')
      if (result.kind === 'success') {
        expect(result.data).toBeNull()
      }
      expect(mockedPost).toHaveBeenCalledWith('/v1/auth/verify-otp', payload)
    })

    it('returns error when OTP is invalid', async () => {
      mockedPost.mockResolvedValueOnce({
        status: 400,
        data: {
          success: false,
          code_message: 'INVALID_OTP',
          message: 'OTP code is invalid',
        },
      })

      const result = await authService.verifyOtp(payload)

      expect(result.kind).toBe('error')
      if (result.kind === 'error') {
        expect(result.code_message).toBe('INVALID_OTP')
      }
    })

    it('returns error when OTP is expired', async () => {
      mockedPost.mockResolvedValueOnce({
        status: 400,
        data: {
          success: false,
          code_message: 'OTP_EXPIRED',
          message: 'OTP has expired',
        },
      })

      const result = await authService.verifyOtp(payload)

      expect(result.kind).toBe('error')
      if (result.kind === 'error') {
        expect(result.code_message).toBe('OTP_EXPIRED')
      }
    })
  })

  describe('login', () => {
    const payload = {
      email: 'user@example.com',
      password: 'P@ssw0rd123',
    }

    it('returns success with token data when login succeeds', async () => {
      mockedPost.mockResolvedValueOnce({
        status: 200,
        data: {
          success: true,
          data: {
            access_token: 'jwt-token',
            refresh_token: 'refresh-token',
            expires_in: 900,
            token_type: 'Bearer',
          },
        },
      })

      const result = await authService.login(payload)

      expect(result.kind).toBe('success')
      if (result.kind === 'success') {
        expect(result.data.access_token).toBe('jwt-token')
        expect(result.data.refresh_token).toBe('refresh-token')
        expect(result.data.expires_in).toBe(900)
        expect(result.data.token_type).toBe('Bearer')
      }
      expect(mockedPost).toHaveBeenCalledWith('/v1/auth/login', payload)
    })

    it('returns error when credentials are invalid', async () => {
      mockedPost.mockResolvedValueOnce({
        status: 401,
        data: {
          success: false,
          code_message: 'INVALID_CREDENTIALS',
          message: 'Invalid credentials',
        },
      })

      const result = await authService.login(payload)

      expect(result.kind).toBe('error')
      if (result.kind === 'error') {
        expect(result.code_message).toBe('INVALID_CREDENTIALS')
      }
    })

    it('returns error when access_token is missing from response', async () => {
      mockedPost.mockResolvedValueOnce({
        status: 200,
        data: {
          success: true,
          data: {
            refresh_token: 'refresh-token',
            expires_in: 900,
            token_type: 'Bearer',
          },
        },
      })

      const result = await authService.login(payload)

      expect(result.kind).toBe('error')
    })
  })

  describe('refreshToken', () => {
    const payload = { refresh_token: 'refresh-token' }

    it('returns success with new tokens', async () => {
      mockedPost.mockResolvedValueOnce({
        status: 200,
        data: {
          success: true,
          data: {
            access_token: 'new-jwt',
            refresh_token: 'new-refresh',
            expires_in: 900,
            token_type: 'Bearer',
          },
        },
      })

      const result = await authService.refreshToken(payload)

      expect(result.kind).toBe('success')
      if (result.kind === 'success') {
        expect(result.data.access_token).toBe('new-jwt')
        expect(result.data.refresh_token).toBe('new-refresh')
      }
      expect(mockedPost).toHaveBeenCalledWith('/v1/auth/refresh-token', payload)
    })

    it('returns error when refresh token is invalid', async () => {
      mockedPost.mockResolvedValueOnce({
        status: 401,
        data: {
          success: false,
          code_message: 'UNAUTHORIZED',
          message: 'Invalid refresh token',
        },
      })

      const result = await authService.refreshToken(payload)

      expect(result.kind).toBe('error')
      if (result.kind === 'error') {
        expect(result.code_message).toBe('UNAUTHORIZED')
      }
    })
  })

  describe('logout', () => {
    const accessToken = 'jwt-token'

    it('returns success when logout succeeds', async () => {
      mockedPost.mockResolvedValueOnce({
        status: 200,
        data: {
          success: true,
          data: null,
        },
      })

      const result = await authService.logout(accessToken)

      expect(result.kind).toBe('success')
      if (result.kind === 'success') {
        expect(result.data).toBeNull()
      }
      expect(mockedPost).toHaveBeenCalledWith(
        '/v1/auth/logout',
        undefined,
        { headers: { Authorization: `Bearer ${accessToken}` } },
      )
    })

    it('returns error when unauthorized (best-effort handled by caller)', async () => {
      mockedPost.mockRejectedValueOnce({
        isAxiosError: true,
        response: {
          status: 401,
          data: {
            success: false,
            message: 'Unauthorized',
            code_message: 'UNAUTHORIZED',
          },
        },
      })

      const result = await authService.logout(accessToken)

      expect(result.kind).toBe('error')
      if (result.kind === 'error') {
        expect(result.status).toBe(401)
      }
    })
  })

  describe('whoami', () => {
    const accessToken = 'jwt-token'

    it('returns user profile on success', async () => {
      mockedGet.mockResolvedValueOnce({
        status: 200,
        data: {
          success: true,
          data: {
            id: 'usr_8f3a2c',
            email: 'user@example.com',
            fullName: 'Nguyen Van A',
            phone: '0901234567',
            role: 'buyer',
            status: 'active',
            countryCode: 'VN',
          },
        },
      })

      const result = await authService.whoami(accessToken)

      expect(result.kind).toBe('success')
      if (result.kind === 'success') {
        expect(result.data.id).toBe('usr_8f3a2c')
        expect(result.data.email).toBe('user@example.com')
        expect(result.data.fullName).toBe('Nguyen Van A')
        expect(result.data.role).toBe('buyer')
      }
      expect(mockedGet).toHaveBeenCalledWith('/v1/auth/whoami', {
        headers: { Authorization: `Bearer ${accessToken}` },
      })
    })

    it('returns error when unauthorized', async () => {
      mockedGet.mockRejectedValueOnce({
        isAxiosError: true,
        response: {
          status: 401,
          data: {
            success: false,
            message: 'Unauthorized',
            code_message: 'UNAUTHORIZED',
          },
        },
      })

      const result = await authService.whoami(accessToken)

      expect(result.kind).toBe('error')
      if (result.kind === 'error') {
        expect(result.status).toBe(401)
      }
    })
  })
})
