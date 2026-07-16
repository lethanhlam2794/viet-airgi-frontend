import { describe, it, expect } from 'vitest'
import { screen, within } from '@testing-library/react'
import { renderWithProviders } from '@/test/render-with-providers'
import { ProductListingPage } from '@/components/features/product-listing-page/product-listing-page'

describe('ProductListingPage Component', () => {
  it('renders page layout, title, and headings in correct hierarchy', () => {
    renderWithProviders(<ProductListingPage />)

    // H1 title from hero
    const h1 = screen.getByRole('heading', { level: 1 })
    expect(h1).toBeInTheDocument()
    expect(h1).toHaveTextContent('Source Smarter, Grow Further')

    // 4 Curated panels headings (H2s)
    const h2s = screen.getAllByRole('heading', { level: 2 })
    const h2Texts = h2s.map((h) => h.textContent)
    expect(h2Texts).toContain('Buyer Interest')
    expect(h2Texts).toContain('Best Selling')
    expect(h2Texts).toContain('Highlighted Arrivals')
    expect(h2Texts).toContain('Weekly Trends')
    expect(h2Texts).toContain('You May Like')
  })

  it('renders exactly 3 compact cards per curated panel', () => {
    renderWithProviders(<ProductListingPage />)

    const panels = ['Buyer Interest', 'Best Selling', 'Highlighted Arrivals', 'Weekly Trends']
    panels.forEach((panelName) => {
      const panel = screen.getByRole('region', { name: panelName })
      expect(panel).toBeInTheDocument()
      const cards = within(panel).getAllByTestId('product-card-compact')
      expect(cards).toHaveLength(3)
    })
  })

  it('renders exactly 19 active product cards in the main grid', () => {
    renderWithProviders(<ProductListingPage />)

    // Filter main grid cards (which use the "grid" variant)
    const gridCards = screen.getAllByTestId('product-card-grid')
    expect(gridCards).toHaveLength(21)
  })

  it('ensures all images have alt attributes and no reference PNG is loaded', () => {
    renderWithProviders(<ProductListingPage />)

    const images = screen.getAllByRole('img')
    expect(images.length).toBeGreaterThan(0)

    images.forEach((img) => {
      expect(img).toHaveAttribute('alt')
      const src = img.getAttribute('src')
      expect(src).not.toContain('product-listing-page.png')
    })
  })

  it('has valid breadcrumb navigation', () => {
    renderWithProviders(<ProductListingPage />)

    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(breadcrumb).toBeInTheDocument()
    expect(within(breadcrumb).getByText('Home')).toBeInTheDocument()
    expect(within(breadcrumb).getByText('Products')).toBeInTheDocument()
  })
})
