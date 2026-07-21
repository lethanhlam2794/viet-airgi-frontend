import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { SiteFooter } from '@/components/layout/site-footer'
import { renderWithProviders } from '@/test/render-with-providers'

describe('SiteFooter', () => {
  it('renders the contentinfo role', () => {
    renderWithProviders(<SiteFooter />)
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  })

  it('renders company tagline', () => {
    renderWithProviders(<SiteFooter />)
    expect(screen.getByText('VIET')).toBeInTheDocument()
    expect(screen.getByText('AGRI')).toBeInTheDocument()
  })

  it('renders the copyright text', () => {
    renderWithProviders(<SiteFooter />)
    expect(screen.getByText(/Copyright/)).toBeInTheDocument()
  })

  it('renders Tiếng Việt as language indicator', () => {
    renderWithProviders(<SiteFooter />)
    expect(screen.getByText('Tiếng Việt')).toBeInTheDocument()
  })

  it('renders trust badge images', () => {
    renderWithProviders(<SiteFooter />)
    const images = screen.getAllByRole('img')
    expect(images.length).toBeGreaterThanOrEqual(1)
  })
})
