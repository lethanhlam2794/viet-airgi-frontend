import { describe, it, expect } from 'vitest'
import { screen, within } from '@testing-library/react'
import { renderWithProviders } from '@/test/render-with-providers'
import { GenresPage } from '@/components/features/genres-page/genres-page'

describe('GenresPage', () => {
  const nonDirectoryHeadings = new Set(['Tìm kiếm phổ biến', 'Bạn chưa tìm thấy sản phẩm mong muốn?'])

  it('renders breadcrumb navigation', () => {
    renderWithProviders(<GenresPage />)
    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(breadcrumb).toBeInTheDocument()
    expect(within(breadcrumb).getByText('Trang chủ')).toBeInTheDocument()
    expect(within(breadcrumb).getByText('Danh mục sản phẩm')).toBeInTheDocument()
  })

  it('renders an accessible h1', () => {
    renderWithProviders(<GenresPage />)
    const h1 = screen.getByRole('heading', { level: 1 })
    expect(h1).toHaveTextContent(/danh mục sản phẩm nông nghiệp/i)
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
      'Giống & lương thực',
      'Rau quả & cây đặc sản',
      'Gia vị & cây công nghiệp',
      'Chăn nuôi & thủy sản',
      'Vật tư & thiết bị nông nghiệp',
      'Nông sản chế biến',
    ])
  })

  it('renders hot searches section', () => {
    renderWithProviders(<GenresPage />)
    const hotSearches = screen.getByRole('region', { name: 'Tìm kiếm phổ biến' })
    expect(hotSearches).toBeInTheDocument()
    expect(within(hotSearches).getAllByRole('link')).toHaveLength(20)
    expect(
      screen.getByRole('heading', { name: 'Bạn chưa tìm thấy sản phẩm mong muốn?' }),
    ).toBeInTheDocument()
  })

  it('renders CTA band with two buttons', () => {
    renderWithProviders(<GenresPage />)
    expect(screen.getByText('Yêu cầu tìm nguồn hàng')).toBeInTheDocument()
    expect(screen.getByText('Thông báo sản phẩm')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Đăng yêu cầu tìm nguồn hàng' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Đặt thông báo' })).toBeInTheDocument()
  })

  it('CTA buttons satisfy minimum touch target', () => {
    renderWithProviders(<GenresPage />)
    const ctaButtons = [
      screen.getByRole('button', { name: 'Đăng yêu cầu tìm nguồn hàng' }),
      screen.getByRole('button', { name: 'Đặt thông báo' }),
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
      'Giống & lương thực',
      'Rau quả & cây đặc sản',
      'Gia vị & cây công nghiệp',
      'Chăn nuôi & thủy sản',
      'Vật tư & thiết bị nông nghiệp',
      'Nông sản chế biến',
      'Tìm kiếm phổ biến',
      'Bạn chưa tìm thấy sản phẩm mong muốn?',
    ]
    const actualOrder = headings.map((h) => h.textContent)
    expect(actualOrder).toEqual(expectedOrder)
  })
})
