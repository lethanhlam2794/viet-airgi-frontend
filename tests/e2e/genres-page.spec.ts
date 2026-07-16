import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const locales = ['vi', 'en', 'ja']
const mobileViewport = { width: 375, height: 812 }
const tabletViewport = { width: 768, height: 1024 }
const desktopViewport = { width: 1080, height: 900 }
const wideViewport = { width: 1455, height: 900 }

const localizedSectionTitles: Record<string, string[]> = {
  vi: [
    'Giống & lương thực',
    'Rau quả & cây đặc sản',
    'Gia vị & cây công nghiệp',
    'Chăn nuôi & thủy sản',
    'Vật tư & thiết bị nông nghiệp',
    'Nông sản chế biến',
  ],
  en: [
    'Seeds & Grains',
    'Fruits & Specialty Crops',
    'Spices & Industrial Crops',
    'Livestock & Aquaculture',
    'Agricultural Supplies & Machinery',
    'Processed Agricultural Products',
  ],
  ja: [
    '種子・穀物',
    '果物・特産作物',
    '香辛料・工芸作物',
    '畜産・水産養殖',
    '農業資材・機械',
    '加工農産品',
  ],
}

const localizedBreadcrumb: Record<string, { home: string; current: string }> = {
  en: { home: 'Home', current: 'Products Directory' },
  vi: { home: 'Trang chủ', current: 'Danh mục sản phẩm' },
  ja: { home: 'ホーム', current: '製品ディレクトリ' },
}

for (const locale of locales) {
  test(`${locale} genres page returns 200`, async ({ page }) => {
    const response = await page.goto(`/${locale}/genres`)
    expect(response?.status()).toBe(200)
  })

  test(`${locale} genres page renders all six sections`, async ({ page }) => {
    await page.goto(`/${locale}/genres`)
    for (const title of localizedSectionTitles[locale]) {
      await expect(page.getByRole('heading', { name: title })).toBeVisible()
    }
  })

  test(`${locale} genres page has localized breadcrumb`, async ({ page }) => {
    await page.goto(`/${locale}/genres`)
    const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' })
    await expect(breadcrumb).toBeVisible()
    await expect(breadcrumb).toContainText(localizedBreadcrumb[locale].home)
    await expect(breadcrumb).toContainText(localizedBreadcrumb[locale].current)
  })

  test(`${locale} genres page has hot searches and CTAs`, async ({ page }) => {
    await page.goto(`/${locale}/genres`)
    const hotSearches = page.getByRole('region', {
      name: /tìm kiếm phổ biến|hot searches|人気検索/i,
    })
    await expect(hotSearches).toBeVisible()
    await expect(hotSearches.getByRole('link')).toHaveCount(20)
    await expect(
      page.getByRole('heading', {
        name: /bạn chưa tìm thấy sản phẩm mong muốn|haven't found what you want|お探しの商品が見つかりませんか/i,
      }),
    ).toBeVisible()
    await expect(
      page.getByRole('button', {
        name: /yêu cầu tìm nguồn hàng|post sourcing request|調達リクエストを投稿/i,
      }),
    ).toBeVisible()
    await expect(
      page.getByRole('button', { name: /đặt thông báo|set alert|アラートを設定/i }),
    ).toBeVisible()
  })

  test(`${locale} genres page has header and footer outside main`, async ({ page }) => {
    await page.goto(`/${locale}/genres`)
    const header = page.locator('header')
    const footer = page.locator('footer')
    await expect(header).toBeVisible()
    await expect(footer).toBeVisible()

    await expect(page.locator('main header')).toHaveCount(0)
    await expect(page.locator('main footer')).toHaveCount(0)
  })

  test(`${locale} genres page has no a11y violations at desktop`, async ({ page }) => {
    await page.setViewportSize(desktopViewport)
    await page.goto(`/${locale}/genres`)

    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations).toEqual([])
  })

  test(`${locale} genres page has no a11y violations at mobile`, async ({ page }) => {
    await page.setViewportSize(mobileViewport)
    await page.goto(`/${locale}/genres`)

    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations).toEqual([])
  })
}

test.describe('Responsive behavior', () => {
  test('no horizontal overflow at 375px', async ({ page }) => {
    await page.setViewportSize(mobileViewport)
    await page.goto('/vi/genres')

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(scrollWidth).toBeLessThanOrEqual(mobileViewport.width + 1)
  })

  test('no horizontal overflow at 768px', async ({ page }) => {
    await page.setViewportSize(tabletViewport)
    await page.goto('/vi/genres')

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(scrollWidth).toBeLessThanOrEqual(tabletViewport.width + 1)
  })

  test('no horizontal overflow at 1080px', async ({ page }) => {
    await page.setViewportSize(desktopViewport)
    await page.goto('/vi/genres')

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(scrollWidth).toBeLessThanOrEqual(desktopViewport.width + 1)
  })

  test('no horizontal overflow at 1455px', async ({ page }) => {
    await page.setViewportSize(wideViewport)
    await page.goto('/vi/genres')

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(scrollWidth).toBeLessThanOrEqual(wideViewport.width + 1)
  })
})

test.describe('Link contract', () => {
  test('all business links on genres page use href="#"', async ({ page }) => {
    await page.goto('/en/genres')
    const main = page.locator('main')
    const links = main.locator('a')
    const count = await links.count()

    let nonHash = 0
    for (let i = 0; i < count; i++) {
      const href = await links.nth(i).getAttribute('href')
      if (href && href !== '#') {
        nonHash++
      }
    }
    expect(nonHash).toBe(0)
  })

  test('CTA buttons do not navigate', async ({ page }) => {
    await page.goto('/en/genres')
    const currentUrl = page.url()

    const sourcingBtn = page.getByRole('button', { name: 'Post Sourcing Request' })
    await sourcingBtn.click()
    await page.waitForTimeout(300)
    expect(page.url()).toBe(currentUrl)

    const alertBtn = page.getByRole('button', { name: 'Set Alert' })
    await alertBtn.click()
    await page.waitForTimeout(300)
    expect(page.url()).toBe(currentUrl)
  })
})

test.describe('Structure and semantics', () => {
  test('exactly one main landmark exists', async ({ page }) => {
    await page.goto('/en/genres')
    await expect(page.locator('main')).toHaveCount(1)
  })

  test('heading order is correct', async ({ page }) => {
    await page.goto('/en/genres')

    const h1 = page.locator('h1')
    await expect(h1).toHaveCount(1)

    const h2s = page.locator('h2')
    const count = await h2s.count()
    expect(count).toBe(7)
  })

  test('representative images have alt text', async ({ page }) => {
    await page.goto('/en/genres')
    const images = page.locator('img[alt]')
    const count = await images.count()
    expect(count).toBeGreaterThanOrEqual(6)
  })
})
