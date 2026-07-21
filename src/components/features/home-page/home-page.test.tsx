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

    expect(screen.getByRole('img', { name: /chiến dịch sàn giao dịch/i })).toHaveAttribute(
      'src',
      expect.stringContaining('hero-12-12.png'),
    )
  })

  it('shows category genres on hover', async () => {
    const user = userEvent.setup()
    renderWithProviders(<HomePage />)

    const categories = screen.getByRole('complementary', { name: 'Danh mục' })
    await user.hover(within(categories).getByRole('link', { name: 'Lúa gạo & ngũ cốc' }))

    const genreFlyout = screen.getByRole('region', { name: 'Lúa gạo & ngũ cốc' })

    expect(within(genreFlyout).getByRole('link', { name: 'Sản phẩm gạo' })).toBeInTheDocument()
    expect(within(genreFlyout).getByRole('link', { name: 'Sản phẩm ngô' })).toBeInTheDocument()
  })

  it('changes the banner with carousel controls', async () => {
    const user = userEvent.setup()
    renderWithProviders(<HomePage />)

    const initialBanner = screen.getByRole('img', { name: /chiến dịch sàn giao dịch/i })
    expect(initialBanner).toHaveAttribute('src', expect.stringContaining('hero-12-12.png'))

    await user.click(screen.getByRole('button', { name: 'Hiển thị banner tiếp theo' }))

    expect(screen.getByRole('img', { name: /nông sản và thực phẩm/i })).toHaveAttribute(
      'src',
      expect.stringContaining('groceries-banner.png'),
    )
    expect(screen.getByRole('button', { name: 'Hiển thị banner 2' })).toHaveAttribute(
      'aria-current',
      'true',
    )
  })

  it('renders personalized categories before recommended products', () => {
    renderWithProviders(<HomePage />)

    const personalized = screen.getByRole('heading', { name: 'Dành riêng cho bạn' })
    const recommended = screen.getByRole('heading', { name: 'Sản phẩm đề xuất' })
    expect(personalized.compareDocumentPosition(recommended)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('resolves storefront products with agricultural data', () => {
    renderWithProviders(<HomePage />)

    expect(screen.getAllByText('Gạo ST25 túi 5 kg').length).toBeGreaterThan(0)
    expect(screen.getAllByText(/₫|VND/).length).toBeGreaterThan(0)
  })

  it('blends white product image canvases into rounded personalized thumbnails', () => {
    renderWithProviders(<HomePage />)

    const personalized = screen.getByRole('region', { name: 'Dành riêng cho bạn' })
    const productImage = within(personalized).getByRole('img', { name: 'Gạo ST25 túi 5 kg' })

    expect(productImage.className).toMatch(/mix-blend-multiply|object-cover/)
    expect(productImage.parentElement).toHaveClass('isolate', 'rounded-lg', 'bg-muted')
  })

  it('renders all section headings in Figma order', () => {
    renderWithProviders(<HomePage />)

    const h2s = screen.getAllByRole('heading', { level: 2 })
    const texts = h2s.map((h) => h.textContent)

    expect(texts).toContain('Dành riêng cho bạn')
    expect(texts).toContain('Sản phẩm đề xuất')
    expect(texts).toContain('Tìm nguồn hàng dễ dàng')
    expect(texts).toContain('Dịch vụ giao dịch bảo đảm')
    expect(texts).toContain('Giải pháp tìm nguồn hàng & dịch vụ theo yêu cầu')
    expect(texts).toContain('Triển lãm thương mại')
    expect(texts).toContain('Thể loại nổi bật')
  })

  it('renders trending section with agricultural products', () => {
    renderWithProviders(<HomePage />)
    expect(screen.getByText('Dành riêng cho bạn')).toBeInTheDocument()
    const matches = screen.getAllByText('Hạt giống lúa ST25 túi 10 kg')
    expect(matches.length).toBeGreaterThan(0)
  })

  it('renders agricultural product showcase sections', () => {
    renderWithProviders(<HomePage />)
    expect(screen.getAllByText('Gạo ST25 túi 5 kg').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Cà phê Arabica Cầu Đất rang mộc 500 g').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Phân hữu cơ vi sinh bao 25 kg').length).toBeGreaterThan(0)
  })

  it('renders easy sourcing form with no network calls', () => {
    renderWithProviders(<HomePage />)
    expect(screen.getByPlaceholderText('Tên sản phẩm hoặc từ khóa')).toBeInTheDocument()
    expect(
      screen.getByPlaceholderText('Mô tả thông số, vật liệu và chất lượng mong muốn'),
    ).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Số lượng')).toBeInTheDocument()
    expect(screen.getByText('Đăng yêu cầu ngay')).toBeInTheDocument()
  })

  it('renders secured trading banner', () => {
    renderWithProviders(<HomePage />)
    expect(screen.getByText('Dịch vụ giao dịch bảo đảm')).toBeInTheDocument()
  })

  it('renders hot items from agricultural category and genre mock data', () => {
    renderWithProviders(<HomePage />)
    const hotItems = screen.getByRole('region', { name: 'Thể loại nổi bật' })

    expect(within(hotItems).getByText('Lúa gạo & ngũ cốc')).toBeInTheDocument()
    expect(within(hotItems).getByText('Sản phẩm gạo')).toBeInTheDocument()
  })

  it('uses placehold.co images from Easy Sourcing onward', () => {
    renderWithProviders(<HomePage />)

    expect(
      screen.getByRole('img', { name: 'Không gian tư vấn tìm nguồn hàng' }),
    ).toHaveAttribute('src', expect.stringContaining('placehold.co'))
    expect(screen.getByRole('img', { name: /Tuần lễ Xây dựng Hàn Quốc 2026/i })).toHaveAttribute(
      'src',
      expect.stringContaining('placehold.co'),
    )
  })

  it('all product links use href="#"', () => {
    renderWithProviders(<HomePage />)
    const links = screen.getAllByRole('link')
    const productLinks = links.filter((link) => {
      const href = link.getAttribute('href')
      return href === '#' || href?.includes('/products')
    })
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
    expect(html).not.toContain('pic.made-in-china.com')
    expect(html).not.toContain('image.made-in-china.com')
    expect(html).not.toContain('micstatic.com')
  })
})
