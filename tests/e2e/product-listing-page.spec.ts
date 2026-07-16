import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const locales = ['vi', 'en', 'ja']
const mobileViewport = { width: 375, height: 812 }
const tabletViewport = { width: 768, height: 1024 }
const desktopViewport = { width: 1024, height: 768 }
const wideViewport = { width: 1455, height: 900 }

const localizedSectionTitles: Record<string, string[]> = {
  vi: [
    'Người mua quan tâm',
    'Bán chạy nhất',
    'Hàng mới nổi bật',
    'Xu hướng hàng tuần',
    'Có thể bạn thích',
  ],
  en: ['Buyer Interest', 'Best Selling', 'Highlighted Arrivals', 'Weekly Trends', 'You May Like'],
  ja: ['バイヤーの関心', 'ベストセラー', '注目の新着', '週刊トレンド', 'あなたへのおすすめ'],
}

for (const locale of locales) {
  test(`${locale} product listing page renders all sections with correct translation`, async ({
    page,
  }) => {
    const response = await page.goto(`/${locale}/products`)
    expect(response?.status()).toBe(200)

    // H1 heading
    await expect(page.locator('h1')).toBeVisible()

    // Curated panel and main grid headings
    const h2s = page.locator('h2')
    for (const title of localizedSectionTitles[locale]) {
      await expect(h2s.filter({ hasText: title })).toBeVisible()
    }

    // Number of curated cards
    const compactCards = page.locator('[data-testid="product-card-compact"]')
    await expect(compactCards).toHaveCount(12)

    // Number of main grid cards
    const gridCards = page.locator('[data-testid="product-card-grid"]')
    await expect(gridCards).toHaveCount(19)
  })

  test(`${locale} product listing page has no a11y violations at desktop`, async ({ page }) => {
    await page.setViewportSize(desktopViewport)
    await page.goto(`/${locale}/products`)

    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations).toEqual([])
  })

  test(`${locale} product listing page has no a11y violations at mobile`, async ({ page }) => {
    await page.setViewportSize(mobileViewport)
    await page.goto(`/${locale}/products`)

    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations).toEqual([])
  })
}

test.describe('Responsive behavior and constraints', () => {
  test('no horizontal overflow at 375px', async ({ page }) => {
    await page.setViewportSize(mobileViewport)
    await page.goto('/vi/products')

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(scrollWidth).toBeLessThanOrEqual(mobileViewport.width + 1)
  })

  test('no horizontal overflow at 768px', async ({ page }) => {
    await page.setViewportSize(tabletViewport)
    await page.goto('/vi/products')

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(scrollWidth).toBeLessThanOrEqual(tabletViewport.width + 1)
  })

  test('no horizontal overflow at 1455px', async ({ page }) => {
    await page.setViewportSize(wideViewport)
    await page.goto('/vi/products')

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(scrollWidth).toBeLessThanOrEqual(wideViewport.width + 1)
  })

  test('all product listing links point to valid routing paths', async ({ page }) => {
    await page.goto('/en/products')
    const links = page.locator('main a')
    const count = await links.count()

    for (let i = 0; i < count; i++) {
      const href = await links.nth(i).getAttribute('href')
      expect(href).toMatch(/^(#|\/en)$/)
    }
  })

  test('no reference PNG is loaded or referenced', async ({ page }) => {
    const requestedPngs: string[] = []
    page.on('request', (request) => {
      const url = request.url()
      if (url.endsWith('.png')) {
        requestedPngs.push(url)
      }
    })

    await page.goto('/en/products')
    expect(requestedPngs.some((url) => url.includes('product-listing-page.png'))).toBe(false)
  })
})
