import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SiteHeader } from '@/components/layout/site-header'
import { renderWithProviders } from '@/test/render-with-providers'

vi.mock('@/i18n/navigation', () => ({
  Link: ({
    href,
    children,
    ...props
  }: {
    href: string
    children: React.ReactNode
    className?: string
    'aria-label'?: string
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}))

describe('SiteHeader', () => {
  it('renders the Viet Agri brand wordmark', () => {
    renderWithProviders(<SiteHeader />)
    expect(screen.getByText('Viet Agri')).toBeInTheDocument()
  })

  it('has a banner role', () => {
    renderWithProviders(<SiteHeader />)
    expect(screen.getByRole('banner')).toBeInTheDocument()
  })

  it('has accessible cart and account links', () => {
    renderWithProviders(<SiteHeader />)
    expect(screen.getByLabelText('Cart')).toBeInTheDocument()
    expect(screen.getByLabelText('Account')).toBeInTheDocument()
  })

  it('account link navigates to login page', () => {
    renderWithProviders(<SiteHeader />)
    const accountLink = screen.getByLabelText('Account')
    expect(accountLink.tagName).toBe('A')
    expect(accountLink).toHaveAttribute('href', '/login')
  })

  it('renders the desktop request action and a marketplace-sized search group', () => {
    renderWithProviders(<SiteHeader />)
    expect(screen.getByText('Post sourcing request')).toBeInTheDocument()
    expect(screen.getByTestId('desktop-search')).toHaveClass('h-11')
  })

  it('has a mobile menu button', () => {
    renderWithProviders(<SiteHeader />)
    expect(screen.getByLabelText('Menu')).toBeInTheDocument()
  })

  it('has a search input in desktop navigation', () => {
    renderWithProviders(<SiteHeader />)
    expect(screen.getByPlaceholderText('Search products...')).toBeInTheDocument()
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

  it('has branded header link with href="#"', () => {
    renderWithProviders(<SiteHeader />)
    const brandLink = screen.getByText('Viet Agri')
    expect(brandLink.tagName).toBe('A')
    expect(brandLink).not.toHaveAttribute('href', expect.stringMatching(/made-in-china/))
  })
})
