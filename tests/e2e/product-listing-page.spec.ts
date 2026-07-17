import { test, expect } from '@playwright/test'

const locales = ['vi', 'en', 'ja']

for (const locale of locales) {
  test(`${locale} products page with genre=rice-products returns 200`, async ({ page }) => {
    const response = await page.goto(`/${locale}/products?genre=genre-rice-products`)
    expect(response?.status()).toBe(200)
  })

  test(`${locale} products page renders genre heading`, async ({ page }) => {
    await page.goto(`/${locale}/products?genre=genre-rice-products`)
    const heading = page.locator('h1')
    await expect(heading).toBeVisible()
    await expect(heading).not.toBeEmpty()
  })

  test(`${locale} products page shows at least 4 product tiles`, async ({ page }) => {
    await page.goto(`/${locale}/products?genre=genre-rice-products`)
    const links = page.locator('main [data-testid^="product-card-"]')
    const count = await links.count()
    expect(count).toBeGreaterThanOrEqual(4)
  })

  test(`${locale} products page with invalid genre shows empty state`, async ({ page }) => {
    await page.goto(`/${locale}/products?genre=genre-nonexistent`)
    await expect(page.locator('main')).toContainText(/not found|not available/i)
    const productLinks = page.locator('main [data-testid^="product-card-"]')
    await expect(productLinks).toHaveCount(0)
  })

  test(`${locale} products page has header and footer outside main`, async ({ page }) => {
    await page.goto(`/${locale}/products?genre=genre-rice-products`)
    const header = page.locator('header')
    const footer = page.locator('footer')
    await expect(header).toBeVisible()
    await expect(footer).toBeVisible()
    await expect(page.locator('main header')).toHaveCount(0)
    await expect(page.locator('main footer')).toHaveCount(0)
  })

  test(`${locale} products page has no horizontal overflow at 375px`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto(`/${locale}/products?genre=genre-rice-products`)
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(scrollWidth).toBeLessThanOrEqual(376)
  })
}

test.describe('Genre selection uniqueness', () => {
  test('product cards render visual placeholders instead of Made-in-China images', async ({
    page,
  }) => {
    await page.goto('/en/products?genre=genre-rice-products')
    const imageSources = await page
      .locator('main img')
      .evaluateAll((images) =>
        images.map((image) => decodeURIComponent(image.getAttribute('src') ?? '')),
      )

    expect(imageSources.length).toBeGreaterThanOrEqual(4)
    for (const source of imageSources) {
      expect(source).toContain('placehold.co')
      expect(source).not.toMatch(/made-in-china\.com|micstatic\.com/)
    }
  })

  test('two different genres show different product sets', async ({ page }) => {
    await page.goto('/en/products?genre=genre-rice-products')
    const titles1 = await page.locator('main [data-testid^="product-card-"] h3').allTextContents()

    await page.goto('/en/products?genre=genre-coffee-products')
    const titles2 = await page.locator('main [data-testid^="product-card-"] h3').allTextContents()

    const set1 = new Set(titles1)
    const overlap = titles2.filter((t) => set1.has(t))
    expect(overlap).toHaveLength(0)
  })

  test('HTML response does not contain products from other genres', async ({ page }) => {
    const resp1 = await page.goto('/en/products?genre=genre-rice-products')
    const html1 = (await resp1?.text()) ?? ''

    const resp2 = await page.goto('/en/products?genre=genre-coffee-products')
    const html2 = (await resp2?.text()) ?? ''

    expect(html1).toContain('ST25')
    expect(html2).toContain('Coffee')
    expect(html1).not.toContain('Arabica')
    expect(html2).not.toContain('ST25')
  })

  test('no duplicate product titles in a single genre page', async ({ page }) => {
    await page.goto('/en/products?genre=genre-rice-seeds')
    const titles = await page.locator('main [data-testid="product-card-grid"] h3').allTextContents()
    expect(new Set(titles).size).toBe(titles.length)
  })
})

test.describe('Navigation from genres page', () => {
  test('clicking genre link navigates to product listing', async ({ page }) => {
    await page.goto('/en/genres')
    const genreLink = page.locator('main a[href*="/products?genre="]').first()
    await expect(genreLink).toBeVisible()
    await genreLink.click()
    await expect(page).toHaveURL(/\/products\?genre=/)
  })
})
