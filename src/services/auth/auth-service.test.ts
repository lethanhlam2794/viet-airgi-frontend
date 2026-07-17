import { describe, it, expect, vi, beforeEach } from 'vitest'
import { authService } from './auth-service'
import { apiClient } from '@/services/apiClient'

vi.mock('@/services/apiClient', () => ({
  apiClient: {
    post: vi.fn(),
  },
}))

const mockedPost = vi.mocked(apiClient.post)

describe('authService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('register', () => {
    const payload = {
      phone: '0901234567',
      email: 'user@example.com',
      password: 'P@ssw0rd123',
      full_name: 'Nguyen Van A',
    }

    it('returns success with data when register succeeds', async () => {
      mockedPost.mockResolvedValueOnce({
        status: 201,
        data: {
          success: true,
          code_message: 'REGISTER_SUCCESS',
          data: {
            user_id: 'usr_8f3a2c',
            phone: '0901234567',
            otp_required: true,
            otp_expires_in: 300,
          },
        },
      })

      const result = await authService.register(payload)

      expect(result.kind).toBe('success')
      if (result.kind === 'success') {
        expect(result.data.user_id).toBe('usr_8f3a2c')
        expect(result.data.otp_required).toBe(true)
      }
      expect(mockedPost).toHaveBeenCalledWith('/api/v1/auth/register', payload)
    })

    it('returns error when success is false', async () => {
      mockedPost.mockResolvedValueOnce({
        status: 409,
        data: {
          success: false,
          code_message: 'PHONE_ALREADY_EXISTS',
          message: 'Phone already registered',
        },
      })

      const result = await authService.register(payload)

      expect(result.kind).toBe('error')
      if (result.kind === 'error') {
        expect(result.code_message).toBe('PHONE_ALREADY_EXISTS')
        expect(result.status).toBe(409)
      }
    })

    it('returns error when data is missing from success response', async () => {
      mockedPost.mockResolvedValueOnce({
        status: 200,
        data: {
          success: true,
          code_message: 'REGISTER_SUCCESS',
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
  })

  describe('verifyOtp', () => {
    const payload = {
      user_id: 'usr_8f3a2c',
      phone: '0901234567',
      otp: '123456',
      purpose: 'register' as const,
    }

    it('returns success when OTP is verified', async () => {
      mockedPost.mockResolvedValueOnce({
        status: 200,
        data: {
          success: true,
          code_message: 'OTP_VERIFIED',
          data: {
            user_id: 'usr_8f3a2c',
            verified: true,
          },
        },
      })

      const result = await authService.verifyOtp(payload)

      expect(result.kind).toBe('success')
      if (result.kind === 'success') {
        expect(result.data.verified).toBe(true)
      }
      expect(mockedPost).toHaveBeenCalledWith('/api/v1/auth/verify-otp', payload)
    })

    it('returns error when OTP is invalid', async () => {
      mockedPost.mockResolvedValueOnce({
        status: 400,
        data: {
          success: false,
          code_message: 'OTP_INVALID',
          message: 'OTP code is invalid',
        },
      })

      const result = await authService.verifyOtp(payload)

      expect(result.kind).toBe('error')
      if (result.kind === 'error') {
        expect(result.code_message).toBe('OTP_INVALID')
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
})
