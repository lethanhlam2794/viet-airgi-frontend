import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { SiteFooter } from '@/components/layout/site-footer'
import { renderWithProviders } from '@/test/render-with-providers'

describe('SiteFooter', () => {
  it('renders the contentinfo role', () => {
    renderWithProviders(<SiteFooter />)
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  })

  it('renders buy, sell, support, and about sections', () => {
    renderWithProviders(<SiteFooter />)
    expect(screen.getByText('Buy')).toBeInTheDocument()
    expect(screen.getByText('Sell')).toBeInTheDocument()
    expect(screen.getByText('Support')).toBeInTheDocument()
    expect(screen.getByText('About')).toBeInTheDocument()
  })

  it('renders the copyright with current year', () => {
    renderWithProviders(<SiteFooter />)
    const year = new Date().getFullYear().toString()
    expect(screen.getByText(new RegExp(year))).toBeInTheDocument()
  })

  it('all footer links use href="#"', () => {
    renderWithProviders(<SiteFooter />)
    const links = screen.getAllByRole('link')
    for (const link of links) {
      expect(link.getAttribute('href')).toBe('#')
    }
  })

  it('renders navigation landmark for footer links', () => {
    renderWithProviders(<SiteFooter />)
    expect(screen.getByLabelText('Footer navigation')).toBeInTheDocument()
  })
})
