import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoginForm } from './login-form'
import { renderWithProviders } from '@/test/render-with-providers'
import { authService } from '@/services/auth/auth-service'
import * as tokenCookie from '@/services/auth/access-token-cookie'

vi.mock('@/services/auth/auth-service', () => ({
  authService: {
    login: vi.fn(),
    whoami: vi.fn(),
  },
}))

vi.mock('@/services/auth/access-token-cookie', () => ({
  setTokenCookies: vi.fn(),
  setAccessTokenCookie: vi.fn(),
  getAccessTokenCookie: vi.fn(),
  getRefreshTokenCookie: vi.fn(),
  clearTokenCookies: vi.fn(),
}))

const mockPush = vi.fn()
const mockSearchParams = new URLSearchParams()

vi.mock('next/navigation', () => ({
  useSearchParams: () => mockSearchParams,
}))

vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  Link: ({
    href,
    children,
    ...props
  }: {
    href: string
    children: React.ReactNode
    className?: string
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}))

const mockLogin = vi.mocked(authService.login)
const mockWhoami = vi.mocked(authService.whoami)
const mockSetTokens = vi.mocked(tokenCookie.setTokenCookies)

describe('LoginForm', () => {
  let originalLocation: Location

  beforeEach(() => {
    vi.clearAllMocks()
    mockSearchParams.delete('register')
    originalLocation = window.location
    Object.defineProperty(window, 'location', {
      configurable: true,
      writable: true,
      value: { href: '' },
    })
  })

  afterEach(() => {
    Object.defineProperty(window, 'location', {
      configurable: true,
      writable: true,
      value: originalLocation,
    })
  })

  it('renders all form fields', () => {
    renderWithProviders(<LoginForm />)

    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Mật khẩu')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Đăng nhập' })).toBeInTheDocument()
  })

  it('shows validation errors for empty fields', async () => {
    const user = userEvent.setup()
    renderWithProviders(<LoginForm />)

    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }))

    await waitFor(() => {
      expect(screen.getByText('Email is required')).toBeInTheDocument()
      expect(screen.getByText('Password is required')).toBeInTheDocument()
    })
  })

  it('calls login with email and redirects on success', async () => {
    mockLogin.mockResolvedValueOnce({
      kind: 'success',
      data: {
        access_token: 'jwt-token',
        refresh_token: 'refresh-token',
        token_type: 'Bearer',
        expires_in: 900,
      },
    })
    mockWhoami.mockResolvedValueOnce({
      kind: 'success',
      data: {
        id: 'usr_8f3a2c',
        email: 'user@example.com',
        fullName: 'Nguyen Van A',
        phone: null,
        role: 'buyer',
        status: 'active',
        countryCode: 'VN',
      },
    })

    const user = userEvent.setup()
    renderWithProviders(<LoginForm />)

    await user.type(screen.getByLabelText('Email'), 'user@example.com')
    await user.type(screen.getByLabelText('Mật khẩu'), 'P@ssw0rd123')
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }))

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        email: 'user@example.com',
        password: 'P@ssw0rd123',
      })
    })

    await waitFor(() => {
      expect(mockSetTokens).toHaveBeenCalled()
      expect(mockWhoami).toHaveBeenCalledWith('jwt-token')
      expect(window.location.href).toBe('/vi')
    })
  })

  it('shows error when login fails', async () => {
    mockLogin.mockResolvedValueOnce({
      kind: 'error',
      status: 401,
      message: 'Invalid credentials',
      code_message: 'INVALID_CREDENTIALS',
    })

    const user = userEvent.setup()
    renderWithProviders(<LoginForm />)

    await user.type(screen.getByLabelText('Email'), 'user@example.com')
    await user.type(screen.getByLabelText('Mật khẩu'), 'wrong')
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
      expect(mockPush).not.toHaveBeenCalled()
    })
  })

  it('shows error when whoami fails after login', async () => {
    mockLogin.mockResolvedValueOnce({
      kind: 'success',
      data: {
        access_token: 'jwt-token',
        refresh_token: 'refresh-token',
        token_type: 'Bearer',
        expires_in: 900,
      },
    })
    mockWhoami.mockResolvedValueOnce({
      kind: 'error',
      status: 401,
      message: 'Unauthorized',
      code_message: 'UNAUTHORIZED',
    })

    const user = userEvent.setup()
    renderWithProviders(<LoginForm />)

    await user.type(screen.getByLabelText('Email'), 'user@example.com')
    await user.type(screen.getByLabelText('Mật khẩu'), 'P@ssw0rd123')
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
      expect(mockPush).not.toHaveBeenCalled()
    })
  })

  it('disables submit during loading', async () => {
    mockLogin.mockImplementation(
      () =>
        new Promise((resolve) =>
          setTimeout(
            () => resolve({ kind: 'error' as const, status: 500, message: 'Timeout' }),
            1000,
          ),
        ),
    )

    const user = userEvent.setup()
    renderWithProviders(<LoginForm />)

    await user.type(screen.getByLabelText('Email'), 'user@example.com')
    await user.type(screen.getByLabelText('Mật khẩu'), 'P@ssw0rd123')

    const button = screen.getByRole('button', { name: 'Đăng nhập' })
    await user.click(button)

    await waitFor(() => {
      expect(button).toBeDisabled()
      expect(screen.getByLabelText('Email')).toBeDisabled()
      expect(screen.getByLabelText('Mật khẩu')).toBeDisabled()
    })
  })

  it('opens registration modal automatically if register query param is true', () => {
    mockSearchParams.set('register', 'true')
    renderWithProviders(<LoginForm />)

    expect(screen.getByRole('heading', { name: 'Tạo tài khoản' })).toBeInTheDocument()
    expect(screen.getAllByLabelText('Email').length).toBe(2)
  })

  it('opens registration modal when clicking the register link', async () => {
    const user = userEvent.setup()
    renderWithProviders(<LoginForm />)

    expect(screen.queryByRole('heading', { name: 'Tạo tài khoản' })).not.toBeInTheDocument()

    const registerBtn = screen.getByRole('button', { name: 'Chưa có tài khoản? Đăng ký' })
    await user.click(registerBtn)

    expect(screen.getByRole('heading', { name: 'Tạo tài khoản' })).toBeInTheDocument()
  })
})
