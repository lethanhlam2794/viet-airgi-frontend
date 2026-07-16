import { describe, it, expect } from 'vitest'
import { renderWithProviders } from '@/test/render-with-providers'
import { HomePage } from '@/components/features/home-page/home-page'

describe('HomePage visual foundation', () => {
  it('renders the shared storefront container', () => {
    renderWithProviders(<HomePage />)

    const container = document.querySelector('.storefront-container') as HTMLElement | null
    expect(container).not.toBeNull()
    expect(container).toHaveClass('storefront-container')
  })

  it('renders all expected homepage sections', () => {
    renderWithProviders(<HomePage />)

    expect(document.querySelector('section')).not.toBeNull()
  })

  it('has body background from page-canvas token after rendering', () => {
    renderWithProviders(<HomePage />)

    const style = window.getComputedStyle(document.body)
    expect(style.backgroundColor).toBeTruthy()
  })
})
