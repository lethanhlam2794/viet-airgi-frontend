import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const locales = ['vi', 'en', 'ja']

for (const locale of locales) {
  test(`${locale} home page loads without errors`, async ({ page }) => {
    const response = await page.goto(`/${locale}`)
    expect(response?.status()).toBe(200)

    await expect(page.locator('h1')).toBeVisible()
  })

  test(`${locale} home page has no obvious a11y violations`, async ({ page }) => {
    await page.goto(`/${locale}`)

    const accessibilityScanResults = await new AxeBuilder({ page }).analyze()

    expect(accessibilityScanResults.violations).toEqual([])
  })
}

test('default locale redirects to /vi', async ({ page }) => {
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
