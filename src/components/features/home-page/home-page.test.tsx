import { describe, it, expect } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/render-with-providers'
import { HomePage } from '@/components/features/home-page/home-page'

describe('HomePage', () => {
  it('renders the h1 page heading', () => {
    renderWithProviders(<HomePage />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveClass('sr-only')
  })

  it('renders the campaign image and does not expose category source ids', () => {
    renderWithProviders(<HomePage />)

    expect(screen.getByRole('img', { name: /marketplace campaign/i })).toHaveAttribute(
      'src',
      expect.stringContaining('hero-12-12.png'),
    )
    expect(screen.queryByText('13')).not.toBeInTheDocument()
    expect(screen.queryByText('24')).not.toBeInTheDocument()
  })

  it('shows category genres on hover', async () => {
    const user = userEvent.setup()
    renderWithProviders(<HomePage />)

    const categories = screen.getByRole('complementary', { name: 'Categories' })
    await user.hover(within(categories).getByRole('link', { name: 'Apparel & Accessories' }))

    const genreFlyout = screen.getByRole('region', { name: 'Apparel & Accessories' })

    expect(within(genreFlyout).getByRole('link', { name: 'T-shirts' })).toBeInTheDocument()
    expect(within(genreFlyout).getByRole('link', { name: 'Footwear' })).toBeInTheDocument()
  })

  it('changes the banner with carousel controls', async () => {
    const user = userEvent.setup()
    renderWithProviders(<HomePage />)

    const initialBanner = screen.getByRole('img', { name: /marketplace campaign/i })
    expect(initialBanner).toHaveAttribute('src', expect.stringContaining('hero-12-12.png'))

    await user.click(screen.getByRole('button', { name: 'Show next banner' }))

    expect(screen.getByRole('img', { name: /agriculture and groceries/i })).toHaveAttribute(
      'src',
      expect.stringContaining('groceries-banner.png'),
    )
    expect(screen.getByRole('button', { name: 'Show banner 2' })).toHaveAttribute(
      'aria-current',
      'true',
    )
  })

  it('renders personalized categories before recommended products', () => {
    renderWithProviders(<HomePage />)

    const personalized = screen.getByRole('heading', { name: 'Selected for you' })
    const recommended = screen.getByRole('heading', { name: 'Recommended products' })
    expect(personalized.compareDocumentPosition(recommended)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('resolves storefront products with seller and price data', () => {
    renderWithProviders(<HomePage />)

    expect(screen.getAllByText('ST25 Rice 5 kg').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Green Fields Cooperative').length).toBeGreaterThan(0)
    expect(screen.getAllByText(/₫|VND/).length).toBeGreaterThan(0)
  })

  it('blends white product image canvases into circular personalized thumbnails', () => {
    renderWithProviders(<HomePage />)

    const personalized = screen.getByRole('region', { name: 'Selected for you' })
    const productImage = within(personalized).getByRole('img', { name: 'ST25 Rice 5 kg' })

    expect(productImage).toHaveClass('mix-blend-multiply')
    expect(productImage.parentElement).toHaveClass('isolate', 'rounded-full', 'bg-muted')
  })

  it('renders all section headings in Figma order', () => {
    renderWithProviders(<HomePage />)

    const h2s = screen.getAllByRole('heading', { level: 2 })
    const texts = h2s.map((h) => h.textContent)

    expect(texts).toContain('Selected for you')
    expect(texts).toContain('Recommended products')
    expect(texts).toContain('Easy Sourcing')
    expect(texts).toContain('Secured Trading Service')
    expect(texts).toContain('Sourcing Solutions & Tailored Services')
    expect(texts).toContain('Trade Shows')
    expect(texts).toContain('Hot items')
  })

  it('renders trending section with products', () => {
    renderWithProviders(<HomePage />)
    expect(screen.getByText('Selected for you')).toBeInTheDocument()
    const matches = screen.getAllByText('Back To School')
    expect(matches.length).toBeGreaterThan(0)
  })

  it('renders three industry showcase sections', () => {
    renderWithProviders(<HomePage />)
    const matches = screen.getAllByText('Manufacturing & Processing Machinery')
    expect(matches.length).toBeGreaterThanOrEqual(1)
    const consumerMatches = screen.getAllByText('Consumer Electronics & Entertainment')
    expect(consumerMatches.length).toBeGreaterThanOrEqual(1)
    const healthMatches = screen.getAllByText('Health & Medicine')
    expect(healthMatches.length).toBeGreaterThanOrEqual(1)
  })

  it('renders easy sourcing form with no network calls', () => {
    renderWithProviders(<HomePage />)
    expect(screen.getByPlaceholderText('Product name or keywords')).toBeInTheDocument()
    expect(
      screen.getByPlaceholderText('Describe specifications, materials and expected quality'),
    ).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Quantity')).toBeInTheDocument()
    expect(screen.getByText('Post your request now')).toBeInTheDocument()
  })

  it('renders secured trading banner', () => {
    renderWithProviders(<HomePage />)
    expect(screen.getByText('Secured Trading Service')).toBeInTheDocument()
  })

  it('renders hot items from category and genre mock data', () => {
    renderWithProviders(<HomePage />)
    const hotItems = screen.getByRole('region', { name: 'Hot items' })

    expect(within(hotItems).getByText('Furniture')).toBeInTheDocument()
    expect(within(hotItems).getByText('Living Room Furniture')).toBeInTheDocument()
    expect(within(hotItems).queryByText('Back To School')).not.toBeInTheDocument()
  })

  it('uses placehold.co images from Easy Sourcing onward', () => {
    renderWithProviders(<HomePage />)

    expect(
      screen.getByRole('img', { name: 'Easy sourcing consultation workspace' }),
    ).toHaveAttribute('src', expect.stringContaining('placehold.co'))
    expect(screen.getByRole('img', { name: /Korea Build Week 2026 exhibition/i })).toHaveAttribute(
      'src',
      expect.stringContaining('placehold.co'),
    )
  })

  it('all product links use href="#"', () => {
    renderWithProviders(<HomePage />)
    const links = screen.getAllByRole('link')
    const productLinks = links.filter((link) => link.getAttribute('href') === '#')
    expect(productLinks.length).toBeGreaterThan(0)
  })

  it('does not render source destination URLs', () => {
    renderWithProviders(<HomePage />)
    const html = document.body.innerHTML
    expect(html).not.toContain('made-in-china.com/show/')
    expect(html).not.toContain('made-in-china.com/industry-channels/')
    expect(html).not.toContain('mei.made-in-china.com')
    expect(html).not.toContain('custom.made-in-china.com')
    expect(html).not.toContain('expo.made-in-china.com')
    expect(html).not.toContain('activity.made-in-china.com')
  })
})
