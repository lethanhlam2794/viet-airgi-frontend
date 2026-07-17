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

    expect(screen.getByLabelText('Full name')).toBeInTheDocument()
    expect(screen.getByLabelText('Phone number')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Register' })).toBeInTheDocument()
  })

  it('shows validation errors for empty fields on submit', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RegisterForm />)

    await user.click(screen.getByRole('button', { name: 'Register' }))

    await waitFor(() => {
      expect(screen.getByText('Phone number is required')).toBeInTheDocument()
      expect(screen.getByText('Email is required')).toBeInTheDocument()
      expect(screen.getByText(/Password must be at least 8 characters/)).toBeInTheDocument()
      expect(screen.getByText('Full name is required')).toBeInTheDocument()
    })
  })

  it('validates phone format', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RegisterForm />)

    await user.type(screen.getByLabelText('Phone number'), '12345')
    await user.click(screen.getByRole('button', { name: 'Register' }))

    await waitFor(() => {
      expect(screen.getByText(/Phone number must be 10-11 digits/)).toBeInTheDocument()
    })
  })

  it('validates email format', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RegisterForm />)

    await user.type(screen.getByLabelText('Email'), 'not-an-email')
    await user.click(screen.getByRole('button', { name: 'Register' }))

    await waitFor(() => {
      expect(screen.getByText('Invalid email address')).toBeInTheDocument()
    })
  })

  it('validates password strength', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RegisterForm />)

    await user.type(screen.getByLabelText('Password'), 'weak')
    await user.click(screen.getByRole('button', { name: 'Register' }))

    await waitFor(() => {
      expect(screen.getByText(/Password must be at least 8 characters/)).toBeInTheDocument()
    })
  })

  it('calls register service with form values on valid submit', async () => {
    mockRegister.mockResolvedValueOnce({
      kind: 'success',
      data: {
        user_id: 'usr_8f3a2c',
        phone: '0901234567',
        otp_required: true,
        otp_expires_in: 300,
      },
    })

    const user = userEvent.setup()
    renderWithProviders(<RegisterForm />)

    await user.type(screen.getByLabelText('Full name'), 'Nguyen Van A')
    await user.type(screen.getByLabelText('Phone number'), '0901234567')
    await user.type(screen.getByLabelText('Email'), 'user@example.com')
    await user.type(screen.getByLabelText('Password'), 'P@ssw0rd123')
    await user.click(screen.getByRole('button', { name: 'Register' }))

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        phone: '0901234567',
        email: 'user@example.com',
        password: 'P@ssw0rd123',
        full_name: 'Nguyen Van A',
      })
    })
  })

  it('shows error message when register fails with code_message', async () => {
    mockRegister.mockResolvedValueOnce({
      kind: 'error',
      status: 409,
      message: 'Phone already registered',
      code_message: 'PHONE_ALREADY_EXISTS',
    })

    const user = userEvent.setup()
    renderWithProviders(<RegisterForm />)

    await user.type(screen.getByLabelText('Full name'), 'Nguyen Van A')
    await user.type(screen.getByLabelText('Phone number'), '0901234567')
    await user.type(screen.getByLabelText('Email'), 'user@example.com')
    await user.type(screen.getByLabelText('Password'), 'P@ssw0rd123')
    await user.click(screen.getByRole('button', { name: 'Register' }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
      expect(screen.getByText('This phone number is already registered.')).toBeInTheDocument()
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

    await user.type(screen.getByLabelText('Full name'), 'Nguyen Van A')
    await user.type(screen.getByLabelText('Phone number'), '0901234567')
    await user.type(screen.getByLabelText('Email'), 'user@example.com')
    await user.type(screen.getByLabelText('Password'), 'P@ssw0rd123')
    await user.click(screen.getByRole('button', { name: 'Register' }))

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

    await user.type(screen.getByLabelText('Full name'), 'Nguyen Van A')
    await user.type(screen.getByLabelText('Phone number'), '0901234567')
    await user.type(screen.getByLabelText('Email'), 'user@example.com')
    await user.type(screen.getByLabelText('Password'), 'P@ssw0rd123')

    const button = screen.getByRole('button', { name: 'Register' })
    await user.click(button)

    await waitFor(() => {
      expect(button).toBeDisabled()
      expect(screen.getByLabelText('Full name')).toBeDisabled()
      expect(screen.getByLabelText('Phone number')).toBeDisabled()
      expect(screen.getByLabelText('Email')).toBeDisabled()
      expect(screen.getByLabelText('Password')).toBeDisabled()
    })
  })
})
