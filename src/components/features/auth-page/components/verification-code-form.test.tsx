import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { VerificationCodeForm } from './verification-code-form'
import { renderWithProviders } from '@/test/render-with-providers'
import { authService } from '@/services/auth/auth-service'

vi.mock('@/services/auth/auth-service', () => ({
  authService: {
    verifyOtp: vi.fn(),
  },
}))

const mockPush = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => new URLSearchParams('email=user%40example.com'),
}))

const mockVerifyOtp = vi.mocked(authService.verifyOtp)

describe('VerificationCodeForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders OTP input field', () => {
    renderWithProviders(<VerificationCodeForm />)

    expect(screen.getByLabelText('Mã OTP')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Xác minh' })).toBeInTheDocument()
  })

  it('shows validation error for empty OTP', async () => {
    const user = userEvent.setup()
    renderWithProviders(<VerificationCodeForm />)

    await user.click(screen.getByRole('button', { name: 'Xác minh' }))

    await waitFor(() => {
      expect(screen.getByText('OTP is required')).toBeInTheDocument()
    })
  })

  it('validates OTP must be exactly 6 digits', async () => {
    const user = userEvent.setup()
    renderWithProviders(<VerificationCodeForm />)

    await user.type(screen.getByLabelText('Mã OTP'), '12345')
    await user.click(screen.getByRole('button', { name: 'Xác minh' }))

    await waitFor(() => {
      expect(screen.getByText('OTP must be exactly 6 digits')).toBeInTheDocument()
    })
  })

  it('calls verifyOtp service with email and account_activation purpose', async () => {
    mockVerifyOtp.mockResolvedValueOnce({
      kind: 'success',
      data: null,
    })

    const user = userEvent.setup()
    renderWithProviders(<VerificationCodeForm />)

    await user.type(screen.getByLabelText('Mã OTP'), '123456')
    await user.click(screen.getByRole('button', { name: 'Xác minh' }))

    await waitFor(() => {
      expect(mockVerifyOtp).toHaveBeenCalledWith({
        email: 'user@example.com',
        otp: '123456',
        purpose: 'account_activation',
      })
    })
  })

  it('redirects to login on successful verification', async () => {
    mockVerifyOtp.mockResolvedValueOnce({
      kind: 'success',
      data: null,
    })

    const user = userEvent.setup()
    renderWithProviders(<VerificationCodeForm />)

    await user.type(screen.getByLabelText('Mã OTP'), '123456')
    await user.click(screen.getByRole('button', { name: 'Xác minh' }))

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/login')
    })
  })

  it('shows error when OTP is invalid', async () => {
    mockVerifyOtp.mockResolvedValueOnce({
      kind: 'error',
      status: 400,
      message: 'OTP is invalid',
      code_message: 'INVALID_OTP',
    })

    const user = userEvent.setup()
    renderWithProviders(<VerificationCodeForm />)

    await user.type(screen.getByLabelText('Mã OTP'), '654321')
    await user.click(screen.getByRole('button', { name: 'Xác minh' }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })
  })

  it('disables submit during loading', async () => {
    mockVerifyOtp.mockImplementation(
      () =>
        new Promise((resolve) =>
          setTimeout(
            () => resolve({ kind: 'error' as const, status: 500, message: 'Timeout' }),
            1000,
          ),
        ),
    )

    const user = userEvent.setup()
    renderWithProviders(<VerificationCodeForm />)

    await user.type(screen.getByLabelText('Mã OTP'), '123456')

    const button = screen.getByRole('button', { name: 'Xác minh' })
    await user.click(button)

    await waitFor(() => {
      expect(button).toBeDisabled()
      expect(screen.getByLabelText('Mã OTP')).toBeDisabled()
    })
  })
})
