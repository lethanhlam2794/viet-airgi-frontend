import { describe, it, expect } from 'vitest'
import { screen, within } from '@testing-library/react'
import { renderWithProviders } from '@/test/render-with-providers'
import { GenresPage } from '@/components/features/genres-page/genres-page'

describe('GenresPage', () => {
  const nonDirectoryHeadings = new Set(['Hot Searches', "Haven't found what you want?"])

  it('renders breadcrumb navigation', () => {
    renderWithProviders(<GenresPage />)
    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(breadcrumb).toBeInTheDocument()
    expect(within(breadcrumb).getByText('Home')).toBeInTheDocument()
    expect(within(breadcrumb).getByText('Products Directory')).toBeInTheDocument()
  })

  it('renders an accessible h1', () => {
    renderWithProviders(<GenresPage />)
    const h1 = screen.getByRole('heading', { level: 1 })
    expect(h1).toHaveTextContent(/agricultural products directory/i)
  })

  it('renders exactly six directory sections', () => {
    renderWithProviders(<GenresPage />)
    const headings = screen.getAllByRole('heading', { level: 2 })
    const sectionHeadings = headings.filter((h) => !nonDirectoryHeadings.has(h.textContent ?? ''))
    expect(sectionHeadings).toHaveLength(6)
  })

  it('sections contain category and genre links', () => {
    renderWithProviders(<GenresPage />)
    const sectionHeadings = screen.getAllByRole('heading', { level: 2 })
    const sectionTitles = sectionHeadings
      .filter((h) => !nonDirectoryHeadings.has(h.textContent ?? ''))
      .map((h) => h.textContent)

    expect(sectionTitles).toEqual([
      'Seeds & Grains',
      'Fruits & Specialty Crops',
      'Spices & Industrial Crops',
      'Livestock & Aquaculture',
      'Agricultural Supplies & Machinery',
      'Processed Agricultural Products',
    ])
  })

  it('renders hot searches section', () => {
    renderWithProviders(<GenresPage />)
    const hotSearches = screen.getByRole('region', { name: 'Hot Searches' })
    expect(hotSearches).toBeInTheDocument()
    expect(within(hotSearches).getAllByRole('link')).toHaveLength(20)
    expect(
      screen.getByRole('heading', { name: "Haven't found what you want?" }),
    ).toBeInTheDocument()
  })

  it('renders CTA band with two buttons', () => {
    renderWithProviders(<GenresPage />)
    expect(screen.getByText('Sourcing Request')).toBeInTheDocument()
    expect(screen.getByText('Product Alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Post Sourcing Request' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Set Alert' })).toBeInTheDocument()
  })

  it('CTA buttons satisfy minimum touch target', () => {
    renderWithProviders(<GenresPage />)
    const ctaButtons = [
      screen.getByRole('button', { name: 'Post Sourcing Request' }),
      screen.getByRole('button', { name: 'Set Alert' }),
    ]
    for (const btn of ctaButtons) {
      expect(btn).toHaveClass('min-h-[44px]')
    }
  })

  it('representative images have alt text', () => {
    renderWithProviders(<GenresPage />)
    const images = screen.getAllByRole('img')
    const sectionImages = images.filter((img) => img.closest('[aria-labelledby]'))
    expect(sectionImages.length).toBe(6)
    for (const img of sectionImages) {
      expect(img).toHaveAttribute('alt')
      expect(img.getAttribute('alt')?.length).toBeGreaterThan(0)
    }
  })

  it('category and genre links point to products pages', () => {
    renderWithProviders(<GenresPage />)
    const productLinks = screen.getAllByRole('link').filter((link) => {
      const href = link.getAttribute('href')
      return href?.includes('/products?')
    })
    expect(productLinks.length).toBeGreaterThanOrEqual(36 + 12)
  })

  it('sections are ordered correctly', () => {
    renderWithProviders(<GenresPage />)
    const headings = screen.getAllByRole('heading', { level: 2 })
    const expectedOrder = [
      'Seeds & Grains',
      'Fruits & Specialty Crops',
      'Spices & Industrial Crops',
      'Livestock & Aquaculture',
      'Agricultural Supplies & Machinery',
      'Processed Agricultural Products',
      'Hot Searches',
      "Haven't found what you want?",
    ]
    const actualOrder = headings.map((h) => h.textContent)
    expect(actualOrder).toEqual(expectedOrder)
  })
})
