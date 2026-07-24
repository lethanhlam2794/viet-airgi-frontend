import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RegisterForm } from './register-form'
import { renderWithProviders } from '@/test/render-with-providers'
import { authService } from '@/services/auth/auth-service'

vi.mock('@/services/auth/auth-service', () => ({
  authService: {
    register: vi.fn(),
  },
}))

const mockPush = vi.fn()

vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  Link: ({
    href,
    children,
    className,
  }: {
    href: string
    children: React.ReactNode
    className?: string
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}))

const mockRegister = vi.mocked(authService.register)

describe('RegisterForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders all form fields', () => {
    renderWithProviders(<RegisterForm />)

    expect(screen.getByLabelText('Họ và tên')).toBeInTheDocument()
    expect(screen.getByLabelText('Số điện thoại')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Mật khẩu')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Đăng ký' })).toBeInTheDocument()
  })

  it('shows validation errors for empty required fields on submit', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RegisterForm />)

    await user.click(screen.getByRole('button', { name: 'Đăng ký' }))

    await waitFor(() => {
      expect(screen.getByText('Email is required')).toBeInTheDocument()
      expect(screen.getByText(/Password must be at least 8 characters/)).toBeInTheDocument()
      expect(screen.getByText('Full name is required')).toBeInTheDocument()
    })
  })

  it('validates phone format when provided', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RegisterForm />)

    await user.type(screen.getByLabelText('Số điện thoại'), '12345')
    await user.click(screen.getByRole('button', { name: 'Đăng ký' }))

    await waitFor(() => {
      expect(screen.getByText(/Phone number must be 10-11 digits/)).toBeInTheDocument()
    })
  })

  it('validates email format', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RegisterForm />)

    await user.type(screen.getByLabelText('Email'), 'not-an-email')
    await user.click(screen.getByRole('button', { name: 'Đăng ký' }))

    await waitFor(() => {
      expect(screen.getByText('Invalid email address')).toBeInTheDocument()
    })
  })

  it('validates password strength', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RegisterForm />)

    await user.type(screen.getByLabelText('Mật khẩu'), 'weak')
    await user.click(screen.getByRole('button', { name: 'Đăng ký' }))

    await waitFor(() => {
      expect(screen.getByText(/Password must be at least 8 characters/)).toBeInTheDocument()
    })
  })

  it('calls register service with mapped values on valid submit', async () => {
    mockRegister.mockResolvedValueOnce({
      kind: 'success',
      data: {
        user_id: 'usr_8f3a2c',
        email: 'user@example.com',
        activation_required: true,
        otp_expires_in: 300,
        countryCode: null,
      },
    })

    const user = userEvent.setup()
    renderWithProviders(<RegisterForm />)

    await user.type(screen.getByLabelText('Họ và tên'), 'Nguyen Van A')
    await user.type(screen.getByLabelText('Số điện thoại'), '0901234567')
    await user.type(screen.getByLabelText('Email'), 'user@example.com')
    await user.type(screen.getByLabelText('Mật khẩu'), 'P@ssw0rd!')
    await user.click(screen.getByRole('button', { name: 'Đăng ký' }))

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        email: 'user@example.com',
        password: 'P@ssw0rd!',
        fullName: 'Nguyen Van A',
        phone: '0901234567',
        countryCode: 'VN',
      })
    })
  })

  it('redirects to verify-code with email on success', async () => {
    mockRegister.mockResolvedValueOnce({
      kind: 'success',
      data: {
        user_id: 'usr_8f3a2c',
        email: 'user@example.com',
        activation_required: true,
        otp_expires_in: 300,
        countryCode: null,
      },
    })

    const user = userEvent.setup()
    renderWithProviders(<RegisterForm />)

    await user.type(screen.getByLabelText('Họ và tên'), 'Nguyen Van A')
    await user.type(screen.getByLabelText('Email'), 'user@example.com')
    await user.type(screen.getByLabelText('Mật khẩu'), 'P@ssw0rd!')
    await user.click(screen.getByRole('button', { name: 'Đăng ký' }))

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/verify-code?email=user%40example.com')
    })
  })

  it('shows error message when register fails with code_message', async () => {
    mockRegister.mockResolvedValueOnce({
      kind: 'error',
      status: 409,
      message: 'Email already registered',
      code_message: 'EMAIL_ALREADY_EXISTS',
    })

    const user = userEvent.setup()
    renderWithProviders(<RegisterForm />)

    await user.type(screen.getByLabelText('Họ và tên'), 'Nguyen Van A')
    await user.type(screen.getByLabelText('Email'), 'user@example.com')
    await user.type(screen.getByLabelText('Mật khẩu'), 'P@ssw0rd!')
    await user.click(screen.getByRole('button', { name: 'Đăng ký' }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })
  })

  it('shows fallback message when code_message is unknown', async () => {
    mockRegister.mockResolvedValueOnce({
      kind: 'error',
      status: 409,
      message: 'Something went wrong',
      code_message: 'UNKNOWN_ERROR',
    })

    const user = userEvent.setup()
    renderWithProviders(<RegisterForm />)

    await user.type(screen.getByLabelText('Họ và tên'), 'Nguyen Van A')
    await user.type(screen.getByLabelText('Email'), 'user@example.com')
    await user.type(screen.getByLabelText('Mật khẩu'), 'P@ssw0rd!')
    await user.click(screen.getByRole('button', { name: 'Đăng ký' }))

    await waitFor(() => {
      expect(screen.getByText('Something went wrong')).toBeInTheDocument()
    })
  })

  it('disables submit button and input fields while submitting', async () => {
    mockRegister.mockImplementation(
      () =>
        new Promise((resolve) =>
          setTimeout(
            () => resolve({ kind: 'error' as const, status: 500, message: 'Timeout' }),
            1000,
          ),
        ),
    )

    const user = userEvent.setup()
    renderWithProviders(<RegisterForm />)

    await user.type(screen.getByLabelText('Họ và tên'), 'Nguyen Van A')
    await user.type(screen.getByLabelText('Số điện thoại'), '0901234567')
    await user.type(screen.getByLabelText('Email'), 'user@example.com')
    await user.type(screen.getByLabelText('Mật khẩu'), 'P@ssw0rd!')

    const button = screen.getByRole('button', { name: 'Đăng ký' })
    await user.click(button)

    await waitFor(() => {
      expect(button).toBeDisabled()
      expect(screen.getByLabelText('Họ và tên')).toBeDisabled()
      expect(screen.getByLabelText('Số điện thoại')).toBeDisabled()
      expect(screen.getByLabelText('Email')).toBeDisabled()
      expect(screen.getByLabelText('Mật khẩu')).toBeDisabled()
    })
  })
})
