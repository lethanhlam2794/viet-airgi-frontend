import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '@/test/render-with-providers'
import { ProductListingPage } from '@/components/features/product-listing-page/product-listing-page'
import { resolveProductListingViewModel } from '@/components/features/product-listing-page/data/product-listing-data'

describe('ProductListingPage', () => {
  it('renders the server-resolved genre heading and products', () => {
    const viewModel = resolveProductListingViewModel({ genreId: 'genre-rice-products' }, 'en')
    const { container } = renderWithProviders(<ProductListingPage viewModel={viewModel} />)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Rice Products')
    expect(screen.getAllByRole('link').length).toBeGreaterThanOrEqual(viewModel.products.length)
    expect(container.querySelectorAll('img').length).toBeGreaterThanOrEqual(
      viewModel.products.length,
    )
  })

  it('renders a not-found state for an invalid genre', () => {
    const viewModel = resolveProductListingViewModel({ genreId: 'genre-nonexistent' }, 'en')
    renderWithProviders(<ProductListingPage viewModel={viewModel} />)

    expect(screen.getByRole('heading', { name: 'Genre not found' })).toBeInTheDocument()
    expect(screen.getByText('The requested product group is not available.')).toBeInTheDocument()
  })

  it('renders an empty state for a mismatched genre and category', () => {
    const viewModel = resolveProductListingViewModel(
      { genreId: 'genre-rice-products', categoryId: 'cat-seeds-seedlings' },
      'en',
    )
    renderWithProviders(<ProductListingPage viewModel={viewModel} />)

    expect(screen.getByText('No products found.')).toBeInTheDocument()
  })
})
