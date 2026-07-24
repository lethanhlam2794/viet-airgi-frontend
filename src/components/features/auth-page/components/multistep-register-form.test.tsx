import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MultistepRegisterForm } from '@/components/features/auth-page/components/multistep-register-form'
import { renderWithProviders } from '@/test/render-with-providers'

// Mock next/navigation
const mockPush = vi.fn()
vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
  Link: ({
    href,
    children,
    ...props
  }: {
    href: string
    children: React.ReactNode
    className?: string
  }) => <a href={href} {...props}>{children}</a>,
}))

// Mock authService
const mockRegister = vi.fn()
vi.mock('@/services/auth/auth-service', () => ({
  authService: {
    register: (...args: any[]) => mockRegister(...args),
  },
}))

describe('MultistepRegisterForm Wizard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders Step 1 (email entry) initially', () => {
    renderWithProviders(<MultistepRegisterForm onClose={vi.fn()} />)

    expect(screen.getByRole('heading', { name: 'Tạo tài khoản' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
  })

  it('shows validation error for invalid email', async () => {
    const user = userEvent.setup()
    renderWithProviders(<MultistepRegisterForm onClose={vi.fn()} />)

    await user.type(screen.getByLabelText('Email'), 'not-an-email')
    await user.type(screen.getByLabelText('Mật khẩu', { exact: true }), 'Pasw0rd!')
    await user.type(screen.getByLabelText('Xác nhận mật khẩu'), 'Pasw0rd!')

    await waitFor(() => {
      expect(screen.getByText('Invalid email address')).toBeInTheDocument()
    })
  })

  it('shows error if password and confirm password do not match', async () => {
    const user = userEvent.setup()
    renderWithProviders(<MultistepRegisterForm onClose={vi.fn()} />)

    await user.type(screen.getByLabelText('Email'), 'test@example.com')
    await user.type(screen.getByLabelText('Mật khẩu', { exact: true }), 'Pasw0rd!')
    await user.type(screen.getByLabelText('Xác nhận mật khẩu'), 'Mismatch!')
    
    await waitFor(() => {
      expect(screen.getByText('Mật khẩu xác nhận không khớp')).toBeInTheDocument()
    })
  })

  it('navigates to Step 2 (details modal) on submitting valid credentials', async () => {
    const user = userEvent.setup()
    renderWithProviders(<MultistepRegisterForm onClose={vi.fn()} />)

    await user.type(screen.getByLabelText('Email'), 'test@example.com')
    await user.type(screen.getByLabelText('Mật khẩu', { exact: true }), 'Pasw0rd!')
    await user.type(screen.getByLabelText('Xác nhận mật khẩu'), 'Pasw0rd!')

    const continueBtn = screen.getByRole('button', { name: 'Tiếp tục' })
    expect(continueBtn).not.toBeDisabled()
    await user.click(continueBtn)

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Tạo tài khoản' })).toBeInTheDocument()
      expect(screen.getByLabelText('Họ và tên')).toBeInTheDocument()
    })
  })

  it('accumulates email and password and submits details successfully', async () => {
    mockRegister.mockResolvedValueOnce({
      kind: 'success',
      data: {
        user_id: 'usr_multistep123',
        email: 'test@example.com',
        activation_required: true,
        otp_expires_in: 300,
        countryCode: 'VN',
      },
    })

    const user = userEvent.setup()
    renderWithProviders(<MultistepRegisterForm onClose={vi.fn()} />)

    // Step 1: Credentials
    await user.type(screen.getByLabelText('Email'), 'test@example.com')
    await user.type(screen.getByLabelText('Mật khẩu', { exact: true }), 'Pasw0rd!')
    await user.type(screen.getByLabelText('Xác nhận mật khẩu'), 'Pasw0rd!')
    await user.click(screen.getByRole('button', { name: 'Tiếp tục' }))

    // Step 2: Details form
    await waitFor(() => expect(screen.getByLabelText('Họ và tên')).toBeInTheDocument())
    await user.type(screen.getByLabelText('Họ và tên'), 'Nguyen Van A')
    await user.type(screen.getByLabelText('Số điện thoại'), '0901234567')
    
    // Check consent checkbox
    const checkbox = screen.getByRole('checkbox', { name: /Tôi đồng ý với/ })
    await user.click(checkbox)

    const submitBtn = screen.getByRole('button', { name: 'Nộp' })
    expect(submitBtn).not.toBeDisabled()
    await user.click(submitBtn)

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'Pasw0rd!',
        confirm_password: 'Pasw0rd!',
        fullName: 'Nguyen Van A',
        phone: '0901234567',
        countryCode: 'VN',
      })
      expect(mockPush).toHaveBeenCalledWith('/verify-code?email=test%40example.com')
    })
  })
})
