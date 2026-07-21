import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoginForm } from './login-form'
import { renderWithProviders } from '@/test/render-with-providers'
import { authService } from '@/services/auth/auth-service'
import { setAccessTokenCookie } from '@/services/auth/access-token-cookie'

vi.mock('@/services/auth/auth-service', () => ({
  authService: {
    login: vi.fn(),
  },
}))

vi.mock('@/services/auth/access-token-cookie', () => ({
  setAccessTokenCookie: vi.fn(),
}))

const mockPush = vi.fn()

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
const mockSetCookie = vi.mocked(setAccessTokenCookie)

describe('LoginForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders all form fields', () => {
    renderWithProviders(<LoginForm />)

    expect(screen.getByLabelText('Số điện thoại hoặc Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Mật khẩu')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Đăng nhập' })).toBeInTheDocument()
  })

  it('shows validation errors for empty fields', async () => {
    const user = userEvent.setup()
    renderWithProviders(<LoginForm />)

    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }))

    await waitFor(() => {
      expect(screen.getByText('Phone or email is required')).toBeInTheDocument()
      expect(screen.getByText('Password is required')).toBeInTheDocument()
    })
  })

  it('calls login service with form values on valid submit', async () => {
    mockLogin.mockResolvedValueOnce({
      kind: 'success',
      data: {
        access_token: 'jwt-token',
        refresh_token: 'refresh-token',
        token_type: 'Bearer',
        expires_in: 3600,
        user: {
          user_id: 'usr_8f3a2c',
          full_name: 'Nguyen Van A',
          phone: '0901234567',
          email: 'user@example.com',
        },
      },
    })

    const user = userEvent.setup()
    renderWithProviders(<LoginForm />)

    await user.type(screen.getByLabelText('Số điện thoại hoặc Email'), '0901234567')
    await user.type(screen.getByLabelText('Mật khẩu'), 'P@ssw0rd123')
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }))

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        identifier: '0901234567',
        password: 'P@ssw0rd123',
      })
    })
  })

  it('sets cookie and redirects on successful login', async () => {
    const loginData = {
      access_token: 'jwt-token',
      refresh_token: 'refresh-token',
      token_type: 'Bearer' as const,
      expires_in: 3600,
      user: {
        user_id: 'usr_8f3a2c',
        full_name: 'Nguyen Van A',
        phone: '0901234567',
        email: 'user@example.com',
      },
    }
    mockLogin.mockResolvedValueOnce({ kind: 'success', data: loginData })

    const user = userEvent.setup()
    renderWithProviders(<LoginForm />)

    await user.type(screen.getByLabelText('Số điện thoại hoặc Email'), '0901234567')
    await user.type(screen.getByLabelText('Mật khẩu'), 'P@ssw0rd123')
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }))

    await waitFor(() => {
      expect(mockSetCookie).toHaveBeenCalledWith(loginData)
      expect(mockPush).toHaveBeenCalledWith('/')
    })
  })

  it('shows error when login fails with INVALID_CREDENTIALS', async () => {
    mockLogin.mockResolvedValueOnce({
      kind: 'error',
      status: 401,
      message: 'Invalid credentials',
      code_message: 'INVALID_CREDENTIALS',
    })

    const user = userEvent.setup()
    renderWithProviders(<LoginForm />)

    await user.type(screen.getByLabelText('Số điện thoại hoặc Email'), '0901234567')
    await user.type(screen.getByLabelText('Mật khẩu'), 'wrong')
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
      expect(screen.getByText('Số điện thoại/email hoặc mật khẩu không đúng.')).toBeInTheDocument()
      expect(mockSetCookie).not.toHaveBeenCalled()
      expect(mockPush).not.toHaveBeenCalled()
    })
  })

  it('does not set cookie when login succeeds but token is missing', async () => {
    mockLogin.mockResolvedValueOnce({
      kind: 'error',
      status: 200,
      message: 'Login failed',
      code_message: undefined,
    })

    const user = userEvent.setup()
    renderWithProviders(<LoginForm />)

    await user.type(screen.getByLabelText('Số điện thoại hoặc Email'), '0901234567')
    await user.type(screen.getByLabelText('Mật khẩu'), 'P@ssw0rd123')
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }))

    await waitFor(() => {
      expect(mockSetCookie).not.toHaveBeenCalled()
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

    await user.type(screen.getByLabelText('Số điện thoại hoặc Email'), '0901234567')
    await user.type(screen.getByLabelText('Mật khẩu'), 'P@ssw0rd123')

    const button = screen.getByRole('button', { name: 'Đăng nhập' })
    await user.click(button)

    await waitFor(() => {
      expect(button).toBeDisabled()
      expect(screen.getByLabelText('Số điện thoại hoặc Email')).toBeDisabled()
      expect(screen.getByLabelText('Mật khẩu')).toBeDisabled()
    })
  })
})
