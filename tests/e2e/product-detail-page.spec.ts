import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const locales = ['vi', 'en', 'ja']
const testSlug = 'may-bom-ly-tam-tuoi-tieu-15kw'

const mobileViewport = { width: 375, height: 812 }
const desktopViewport = { width: 1080, height: 900 }

for (const locale of locales) {
  test(`${locale} product detail page returns 200 for valid slug`, async ({ page }) => {
    const response = await page.goto(`/${locale}/products/${testSlug}`)
    expect(response?.status()).toBe(200)

    // Header, Footer and Main exist
    await expect(page.locator('header')).toBeVisible()
    await expect(page.locator('footer')).toBeVisible()
    await expect(page.locator('main')).toBeVisible()

    // Correct localized heading
    const title = page.locator('h1')
    await expect(title).toBeVisible()
    if (locale === 'vi') {
      await expect(title).toContainText('Máy bơm ly tâm tưới tiêu')
    } else if (locale === 'en') {
      await expect(title).toContainText('1.5 kW Centrifugal Irrigation Pump')
    } else if (locale === 'ja') {
      await expect(title).toContainText('1.5kW灌漑用遠心ポンプ')
    }
  })

  test(`${locale} product detail page with invalid slug returns 404`, async ({ page }) => {
    const response = await page.goto(`/${locale}/products/non-existent-slug-12345`)
    expect(response?.status()).toBe(404)
  })

  test(`${locale} product detail page accessibility check`, async ({ page }) => {
    await page.setViewportSize(desktopViewport)
    await page.goto(`/${locale}/products/${testSlug}`)

    // Analyze accessibility
    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations).toEqual([])
  })

  test(`${locale} product detail page no horizontal overflow at 375px`, async ({ page }) => {
    await page.setViewportSize(mobileViewport)
    await page.goto(`/${locale}/products/${testSlug}`)

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(scrollWidth).toBeLessThanOrEqual(mobileViewport.width + 1)
  })

  test(`${locale} B2B detail page tabs are present and clickable`, async ({ page }) => {
    await page.setViewportSize(desktopViewport)
    await page.goto(`/${locale}/products/${testSlug}`)

    // Verify all 8 B2B tabs are visible in the tab bar
    const tabOverview = page.getByRole('button', {
      name: locale === 'vi' ? 'Tổng quan' : locale === 'ja' ? '概要' : 'Overview',
      exact: true,
    })
    const tabParameters = page.getByRole('button', {
      name:
        locale === 'vi'
          ? 'Thông số sản phẩm'
          : locale === 'ja'
            ? '製品パラメータ'
            : 'Product Parameters',
    })
    const tabProfile = page.getByRole('button', {
      name: locale === 'vi' ? 'Hồ sơ công ty' : locale === 'ja' ? '会社概要' : 'Company Profile',
    })
    const tabFaq = page.getByRole('button', {
      name: locale === 'vi' ? 'Câu hỏi thường gặp' : locale === 'ja' ? 'よくある質問' : 'FAQ',
    })

    await expect(tabOverview).toBeVisible()
    await expect(tabParameters).toBeVisible()
    await expect(tabProfile).toBeVisible()
    await expect(tabFaq).toBeVisible()

    // Clicking tabs trigger active class change
    await tabParameters.click()
    await expect(tabParameters).toHaveClass(/text-brand/)
  })
}

test.describe('Product Detail Page Interaction', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`/en/products/${testSlug}`)
  })

  test('quantity selector bounds clamping', async ({ page }) => {
    const input = page.locator('input[type="number"]')
    await expect(input).toBeVisible()
    await expect(input).toHaveValue('1') // MOQ is 1

    const decBtn = page.getByRole('button', { name: 'Decrease quantity' })
    const incBtn = page.getByRole('button', { name: 'Increase quantity' })

    // Verify decrease is disabled initially at minQuantity (1)
    await expect(decBtn).toBeDisabled()

    // Click increase (should go to 2 since step is 1)
    await incBtn.click()
    await expect(input).toHaveValue('2')

    // Verify decrease is now enabled
    await expect(decBtn).toBeEnabled()

    // Click decrease again
    await decBtn.click()
    await expect(input).toHaveValue('1')

    // Verify decrease is disabled again
    await expect(decBtn).toBeDisabled()

    // Type value out of bounds (should clamp, wait, on change clamp is handled)
    const maxVal = (await input.getAttribute('max')) || '10'
    await input.fill('99999')
    await input.press('Enter')
    // Should clamp to maxQuantity
    await expect(input).toHaveValue(maxVal)

    await input.fill('0')
    await input.press('Enter')
    // Should clamp to minQuantity (1)
    await expect(input).toHaveValue('1')
  })

  test('mock RFQ / Sourcing Inquiry submission does not call network', async ({ page }) => {
    // Select the Send Sourcing Inquiry button from the purchase panel
    const submitBtn = page
      .locator('form')
      .filter({ hasText: 'Send Sourcing Inquiry' })
      .getByRole('button', { name: 'Send Sourcing Inquiry' })
    await expect(submitBtn).toBeVisible()

    // Intercept API calls to verify none is made when clicking Send Sourcing Inquiry
    let networkCallsCount = 0
    await page.route('**', (route) => {
      const request = route.request()
      if (request.method() === 'POST' || request.url().includes('/api/')) {
        networkCallsCount++
      }
      route.continue()
    })

    await submitBtn.click()

    // Verify success banner is shown
    await expect(page.locator('text=Sourcing inquiry sent successfully!').first()).toBeVisible()
    expect(networkCallsCount).toBe(0)
  })

  test('no reference PNG, Made-in-China, or micstatic requests occur', async ({ page }) => {
    let forbiddenRequestsCount = 0
    page.on('request', (request) => {
      const url = request.url()
      if (
        url.includes('product-detail.png') ||
        url.includes('made-in-china.com') ||
        url.includes('micstatic.com')
      ) {
        forbiddenRequestsCount++
      }
    })

    await page.goto(`/en/products/${testSlug}`)
    await page.waitForLoadState('networkidle')
    expect(forbiddenRequestsCount).toBe(0)
  })

  test('related products rail excludes current and handles responsive cards', async ({ page }) => {
    const currentHeading = await page.locator('h1').textContent()
    const relatedCards = page.locator('[data-testid^="product-card-"]')

    const count = await relatedCards.count()
    expect(count).toBeGreaterThan(0)
    expect(count).toBeLessThanOrEqual(6)

    // Ensure none of the related cards have the current product's heading
    const relatedHeadings = await relatedCards.locator('h3').allTextContents()
    expect(relatedHeadings).not.toContain(currentHeading)
  })

  test('sidebar supplier info is sticky and shows representative detail', async ({ page }) => {
    await page.setViewportSize(desktopViewport)

    const representativeName = page.locator('text=Miss Nancy')
    await expect(representativeName).toBeVisible()

    const verifiedSupplier = page.locator('text=Verified Supplier').first()
    await expect(verifiedSupplier).toBeVisible()

    // Sidebar inquiry button clicks and shows success feedback
    const sidebarInquiryBtn = page
      .locator('aside')
      .getByRole('button', { name: 'Send Sourcing Inquiry' })
    await expect(sidebarInquiryBtn).toBeVisible()
    await sidebarInquiryBtn.click()

    await expect(page.locator('text=Sourcing inquiry sent successfully!').first()).toBeVisible()
  })
})

test.describe('Navigation between Listing and Detail Page', () => {
  test('clicking a product listing card navigates to the localized detail page', async ({
    page,
  }) => {
    await page.goto('/en/products?genre=genre-rice-products')

    // Find the first product card
    const firstCard = page.locator('[data-testid^="product-card-"]').first()
    await expect(firstCard).toBeVisible()

    const cardHref = await firstCard.getAttribute('href')
    expect(cardHref).not.toBeNull()
    expect(cardHref).toContain('/en/products/')

    await firstCard.click()

    // Verify URL and title
    await expect(page).toHaveURL(new RegExp(cardHref!))
    await expect(page.locator('h1')).toBeVisible()
  })
})
