import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const locales = ['vi', 'en', 'ja']
const mobileViewport = { width: 375, height: 812 }
const tabletViewport = { width: 768, height: 1024 }
const desktopViewport = { width: 1024, height: 768 }
const wideViewport = { width: 1455, height: 900 }
const localizedSectionTitles: Record<string, { selected: string; recommended: string }> = {
  vi: { selected: 'Dành riêng cho bạn', recommended: 'Sản phẩm đề xuất' },
  en: { selected: 'Selected for you', recommended: 'Recommended products' },
  ja: { selected: 'あなたのためのセレクション', recommended: 'おすすめ商品' },
}
const localizedLowerSectionTitles: Record<string, { sourcing: string; tradeShows: string }> = {
  vi: {
    sourcing: 'Giải pháp tìm nguồn hàng & dịch vụ theo yêu cầu',
    tradeShows: 'Triển lãm thương mại',
  },
  en: { sourcing: 'Sourcing Solutions & Tailored Services', tradeShows: 'Trade Shows' },
  ja: { sourcing: '調達ソリューションとカスタムサービス', tradeShows: '展示会' },
}

for (const locale of locales) {
  test(`${locale} homepage renders all major sections`, async ({ page }) => {
    await page.goto(`/${locale}`)

    await expect(page.locator('h1')).toBeAttached()
    await expect(page.locator('h1')).toHaveText(/Viet Agri/i)

    const h2s = page.locator('h2')
    await expect(h2s.filter({ hasText: localizedSectionTitles[locale].selected })).toBeVisible()
    await expect(h2s.filter({ hasText: localizedSectionTitles[locale].recommended })).toBeVisible()
    await expect(
      h2s.filter({ hasText: localizedLowerSectionTitles[locale].sourcing }),
    ).toBeVisible()
    await expect(
      h2s.filter({ hasText: localizedLowerSectionTitles[locale].tradeShows }),
    ).toBeVisible()
  })

  test(`${locale} homepage has no a11y violations at desktop`, async ({ page }) => {
    await page.setViewportSize(desktopViewport)
    await page.goto(`/${locale}`)

    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations).toEqual([])
  })

  test(`${locale} homepage has no a11y violations at mobile`, async ({ page }) => {
    await page.setViewportSize(mobileViewport)
    await page.goto(`/${locale}`)

    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations).toEqual([])
  })
}

test.describe('Responsive behavior', () => {
  test('no horizontal overflow at 375px', async ({ page }) => {
    await page.setViewportSize(mobileViewport)
    await page.goto('/vi')

    const body = page.locator('body')
    const box = await body.boundingBox()
    if (box) {
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(scrollWidth).toBeLessThanOrEqual(mobileViewport.width + 1)
    }
  })

  test('no horizontal overflow at 768px', async ({ page }) => {
    await page.setViewportSize(tabletViewport)
    await page.goto('/vi')

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(scrollWidth).toBeLessThanOrEqual(tabletViewport.width + 1)
  })

  test('no horizontal overflow at 1455px', async ({ page }) => {
    await page.setViewportSize(wideViewport)
    await page.goto('/vi')

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(scrollWidth).toBeLessThanOrEqual(wideViewport.width + 1)
  })
})

test.describe('Accessibility and structure', () => {
  test('skip link targets #main-content', async ({ page }) => {
    await page.goto('/en')
    const skipLink = page.locator('a[href="#main-content"]')
    await expect(skipLink).toBeAttached()
    await expect(page.locator('main#main-content')).toBeAttached()
  })

  test('exactly one main landmark exists', async ({ page }) => {
    await page.goto('/en')
    const mainElements = page.locator('main')
    await expect(mainElements).toHaveCount(1)
  })

  test('header and footer are outside main', async ({ page }) => {
    await page.goto('/en')
    const header = page.locator('header')
    const footer = page.locator('footer')
    await expect(header).toBeVisible()
    await expect(footer).toBeVisible()

    const headerInMain = page.locator('main header')
    const footerInMain = page.locator('main footer')
    await expect(headerInMain).toHaveCount(0)
    await expect(footerInMain).toHaveCount(0)
  })

  test('keyboard navigation works on header', async ({ page }) => {
    await page.goto('/en')
    await page.keyboard.press('Tab')
    const focused = page.locator(':focus')
    await expect(focused).toBeAttached()
  })

  test('all business/product links use valid routing paths', async ({ page }) => {
    await page.goto('/en')
    const links = page.locator('a')
    const count = await links.count()

    for (let i = 0; i < count; i++) {
      const href = await links.nth(i).getAttribute('href')
      if (href) {
        expect(href).toMatch(
          /^(#|#main-content|\/en|\/en\/products(\?.*)?|\/en\/products\/[a-zA-Z0-9_-]+|\/en\/genres|\/en\/genres#.*|\/en\/login|\/en\/register|\/en\/verify-code)$/,
        )
      }
    }
  })
})

test.describe('Forms and controls', () => {
  test('category hover reveals genres and banner controls change slides', async ({ page }) => {
    await page.setViewportSize(wideViewport)
    await page.goto('/en')

    const categoryLink = page.getByRole('link', { name: 'Seeds & Seedlings' }).first()
    await categoryLink.hover()
    const genreFlyout = page.getByRole('region', { name: 'Seeds & Seedlings' })

    await expect(genreFlyout).toBeVisible()
    await expect(genreFlyout.getByRole('link', { name: 'Rice Seeds' })).toBeVisible()

    await page.getByRole('button', { name: 'Show next banner' }).click()
    await expect(page.getByRole('img', { name: /agriculture and produce/i })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Show banner 2' })).toHaveAttribute(
      'aria-current',
      'true',
    )
  })

  test('search form does not navigate on submit', async ({ page }) => {
    await page.goto('/en')
    const currentUrl = page.url()

    const searchInput = page.locator('input[type="search"]').first()
    await expect(searchInput).toBeVisible()
    await searchInput.fill('test')

    await searchInput.press('Enter')
    await page.waitForTimeout(500)

    expect(page.url()).toBe(currentUrl)
  })

  test('sourcing RFQ form prevents default submission', async ({ page }) => {
    await page.goto('/en')
    const form = page.locator('section').filter({ hasText: 'Easy Sourcing' }).locator('form')
    await expect(form).toBeVisible()

    const submitBtn = form.locator('button[type="submit"]')
    await submitBtn.click()
    await page.waitForTimeout(500)

    const currentUrl = page.url()
    expect(currentUrl).toContain('/en')
  })
})

test.describe('Image handling', () => {
  test('product images have alt text', async ({ page }) => {
    await page.goto('/en')

    const images = page.locator('img')
    const count = await images.count()
    let missingAltAttribute = 0
    for (let i = 0; i < Math.min(count, 50); i++) {
      const alt = await images.nth(i).getAttribute('alt')
      if (alt === null) {
        missingAltAttribute++
      }
    }
    expect(missingAltAttribute).toBe(0)
  })
})

test.describe('Default locale redirect', () => {
  test('redirects / to /vi', async ({ page }) => {
    await page.goto('/')
    await page.waitForURL(/\/vi/)
    expect(page.url()).toContain('/vi')
  })

  test('document has a valid title', async ({ page }) => {
    await page.goto('/en')
    const title = await page.title()
    expect(title).toBeTruthy()
    expect(title.length).toBeGreaterThan(0)
  })
})
