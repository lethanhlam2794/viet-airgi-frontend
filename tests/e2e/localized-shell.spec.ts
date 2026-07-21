import { test, expect } from '@playwright/test'

const locales = ['vi']

for (const locale of locales) {
  test(`${locale} home page loads without errors`, async ({ page }) => {
    const response = await page.goto(`/${locale}`)
    expect(response?.status()).toBe(200)

    await expect(page.locator('h1')).toBeVisible()
  })

  test(`${locale} header and footer render`, async ({ page }) => {
    await page.goto(`/${locale}`)

    const header = page.locator('header')

    await expect(header).toBeVisible()
    await expect(header.getByRole('link', { name: 'Viet Agri', exact: true })).toBeVisible()
    await expect(page.locator('footer')).toBeVisible()
  })
}

test.describe('canonical locale redirects', () => {
  test('default locale redirects to /vi', async ({ page }) => {
    await page.goto('/')
    await page.waitForURL(/\/vi/)
    expect(page.url()).toContain('/vi')
  })

  test('/en redirects to /vi', async ({ page }) => {
    const response = await page.goto('/en')
    await page.waitForURL(/\/vi$/)
    expect(page.url()).toBe(new URL('/vi', page.url()).href)
  })

  test('/ja redirects to /vi', async ({ page }) => {
    const response = await page.goto('/ja')
    await page.waitForURL(/\/vi$/)
    expect(page.url()).toBe(new URL('/vi', page.url()).href)
  })

  test('/en/cart redirects to /vi/cart', async ({ page }) => {
    const response = await page.goto('/en/cart')
    await page.waitForURL(/\/vi\/cart/)
    expect(page.url()).toContain('/vi/cart')
  })

  test('/ja/checkout redirects to /vi/checkout preserving query', async ({ page }) => {
    const response = await page.goto('/ja/checkout?step=payment')
    await page.waitForURL(/\/vi\/checkout/)
    const url = new URL(page.url())
    expect(url.pathname).toBe('/vi/checkout')
    expect(url.searchParams.get('step')).toBe('payment')
  })

  test('/cart redirects to /vi/cart', async ({ page }) => {
    const response = await page.goto('/cart')
    await page.waitForURL(/\/vi\/cart/)
    expect(page.url()).toContain('/vi/cart')
  })

  test('/vi/* does not redirect', async ({ page }) => {
    const response = await page.goto('/vi')
    expect(response?.status()).toBe(200)
    expect(page.url()).toContain('/vi')
  })

  test('/api/health is not intercepted', async ({ page }) => {
    const response = await page.goto('/api/health')
    expect(response?.status()).not.toBe(307)
  })

  test('/_next/* is not redirected', async ({ page }) => {
    const response = await page.goto('/_next/static/chunk.js')
    expect(response?.status()).not.toBe(307)
  })

  test('/favicon.ico is not redirected', async ({ page }) => {
    const response = await page.goto('/favicon.ico')
    expect(response?.status()).not.toBe(307)
  })

  test('/enigma is not matched as locale en', async ({ page }) => {
    const response = await page.goto('/enigma')
    await page.waitForURL(/\/vi\/enigma/)
    expect(page.url()).toContain('/vi/enigma')
  })
})

test('document has a valid title', async ({ page }) => {
  await page.goto('/vi')
  const title = await page.title()
  expect(title).toBeTruthy()
  expect(title.length).toBeGreaterThan(0)
})
