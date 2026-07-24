import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SiteHeader } from '@/components/layout/site-header'
import { renderWithProviders, makeStore } from '@/test/render-with-providers'
import { setUser } from '@/store/auth/auth-slice'

vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
  Link: ({
    href,
    children,
    ...props
  }: {
    href: string
    children: React.ReactNode
    className?: string
    'aria-label'?: string
    onClick?: () => void
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}))

describe('SiteHeader', () => {
  it('renders the Viet Agri brand logo', () => {
    renderWithProviders(<SiteHeader />)
    expect(screen.getByAltText('Viet Agri')).toBeInTheDocument()
  })

  it('has a banner role', () => {
    renderWithProviders(<SiteHeader />)
    expect(screen.getByRole('banner')).toBeInTheDocument()
  })

  it('has accessible cart and user menu dropdown when unauthenticated', () => {
    renderWithProviders(<SiteHeader />)
    expect(screen.getByLabelText('Giỏ hàng')).toBeInTheDocument()
    expect(screen.getByLabelText('User menu')).toBeInTheDocument()
  })

  it('opens login dropdown and contains a link to login page when unauthenticated', async () => {
    const user = userEvent.setup()
    renderWithProviders(<SiteHeader />)
    
    // Toggle dropdown
    const userMenuButton = screen.getByLabelText('User menu')
    await user.click(userMenuButton)

    const loginLink = screen.getByRole('link', { name: 'Đăng nhập' })
    expect(loginLink).toBeInTheDocument()
    expect(loginLink).toHaveAttribute('href', '/login')
  })

  it('renders user menu when authenticated', async () => {
    const userEventInstance = userEvent.setup()
    const store = makeStore()
    
    // Authenticate store
    store.dispatch(
      setUser({
        id: 'usr_123',
        email: 'test@example.com',
        fullName: 'Nguyen Van A',
        phone: '0901234567',
        role: 'buyer',
        status: 'active',
        countryCode: 'VN',
      })
    )

    renderWithProviders(<SiteHeader />, { store })

    // Button should be visible but user name shouldn't be directly on the header
    expect(screen.getByLabelText('User menu')).toBeInTheDocument()
    expect(screen.queryByText('Nguyen Van A')).not.toBeInTheDocument()

    // Click to open dropdown
    await userEventInstance.click(screen.getByLabelText('User menu'))

    // Verify dropdown items
    expect(screen.getByText('Nguyen Van A')).toBeInTheDocument()
    expect(screen.getByText('test@example.com')).toBeInTheDocument()
    expect(screen.getByText('Thông tin cá nhân')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Đăng xuất' })).toBeInTheDocument()
  })

  it('renders the desktop request action', () => {
    renderWithProviders(<SiteHeader />)
    expect(screen.getByText('Yêu cầu báo giá')).toBeInTheDocument()
  })

  it('has a mobile menu button', () => {
    renderWithProviders(<SiteHeader />)
    expect(screen.getByLabelText('Menu')).toBeInTheDocument()
  })

  it('has a search input in desktop navigation', () => {
    renderWithProviders(<SiteHeader />)
    expect(screen.getByPlaceholderText('Tìm kiếm sản phẩm...')).toBeInTheDocument()
  })

  it('opens mobile navigation when menu button is clicked', async () => {
    const user = userEvent.setup()
    renderWithProviders(<SiteHeader />)

    await user.click(screen.getByLabelText('Menu'))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('closes mobile navigation when close button is clicked', async () => {
    const user = userEvent.setup()
    renderWithProviders(<SiteHeader />)

    await user.click(screen.getByLabelText('Menu'))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await user.click(screen.getByLabelText('Close menu'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
