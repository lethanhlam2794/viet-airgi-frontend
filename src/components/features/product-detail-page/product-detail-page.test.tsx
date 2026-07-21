import { describe, expect, it } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import { renderWithProviders } from '@/test/render-with-providers'
import { ProductDetailPage } from './product-detail-page'
import { resolveProductDetailPageViewModel } from './data/product-detail-data'
import { vi } from 'vitest'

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

describe('ProductDetailPage Component', () => {
  const testSlug = 'may-bom-ly-tam-tuoi-tieu-15kw'

  it('renders standard product detail components correctly', () => {
    const viewModel = resolveProductDetailPageViewModel(testSlug, 'en')
    expect(viewModel).toBeDefined()
    renderWithProviders(<ProductDetailPage viewModel={viewModel!} />)

    // Heading
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(viewModel!.title)

    // Price
    expect(screen.getByText(viewModel!.price)).toBeInTheDocument()

    // Breadcrumbs
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument()
    expect(screen.getByText('Home')).toBeInTheDocument()
    expect(screen.getByText('Products')).toBeInTheDocument()

    // Gallery
    expect(screen.getByRole('img', { name: viewModel!.gallery[0].alt })).toBeInTheDocument()

    // Purchase Panel Details
    expect(screen.getAllByText(/MOQ: 1 Piece/i).length).toBeGreaterThan(0)

    // Specifications
    expect(screen.getByRole('table', { name: /Product Specifications|Thông số sản phẩm/i })).toBeInTheDocument()
    expect(screen.getByText('SKU')).toBeInTheDocument()
    expect(screen.getByText(viewModel!.sku)).toBeInTheDocument()

    // Seller Info
    expect(
      screen.getByRole('heading', { level: 3, name: viewModel!.seller.displayName }),
    ).toBeInTheDocument()
  })

  it('interacts with quantity controls and respects bounds', () => {
    const viewModel = resolveProductDetailPageViewModel(testSlug, 'en')
    expect(viewModel).toBeDefined()
    renderWithProviders(<ProductDetailPage viewModel={viewModel!} />)

    const input = screen.getByRole('spinbutton') as HTMLInputElement
    expect(input.value).toBe(String(viewModel!.purchase.minQuantity))

    const incButton = screen.getByLabelText(/Increase quantity|Tăng số lượng/i)
    const decButton = screen.getByLabelText(/Decrease quantity|Giảm số lượng/i)

    // Click increment
    fireEvent.click(incButton)
    expect(input.value).toBe(String(viewModel!.purchase.minQuantity + viewModel!.purchase.step))

    // Click decrement
    fireEvent.click(decButton)
    expect(input.value).toBe(String(viewModel!.purchase.minQuantity))

    // Decrement beyond min (should remain at min)
    fireEvent.click(decButton)
    expect(input.value).toBe(String(viewModel!.purchase.minQuantity))

    // Input changes manually with bounds clamp
    fireEvent.change(input, { target: { value: '9999999' } })
    expect(input.value).toBe(String(viewModel!.purchase.maxQuantity))

    fireEvent.change(input, { target: { value: '0' } })
    expect(input.value).toBe(String(viewModel!.purchase.minQuantity))
  })
})
