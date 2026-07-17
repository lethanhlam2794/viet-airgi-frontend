import { test, expect } from '@playwright/test'

test.describe('Buyer Auth Smoke', () => {
  test('register form renders and validates', async ({ page }) => {
    await page.goto('/en/register')

    await expect(page.getByRole('heading', { name: 'Register' })).toBeVisible()
    await expect(page.getByLabel('Full name')).toBeVisible()
    await expect(page.getByLabel('Phone number')).toBeVisible()
    await expect(page.getByLabel('Email')).toBeVisible()
    await expect(page.locator('input[name="password"]')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Register' })).toBeVisible()
    await expect(page.getByText('Already have an account? Login', { exact: false })).toBeVisible()
  })

  test('register form shows validation errors', async ({ page }) => {
    await page.goto('/en/register')

    await page.getByRole('button', { name: 'Register' }).click()

    await expect(page.getByText('Phone number is required')).toBeVisible()
    await expect(page.getByText('Email is required')).toBeVisible()
    await expect(page.getByText(/Password must be at least 8 characters/)).toBeVisible()
    await expect(page.getByText('Full name is required')).toBeVisible()
  })

  test('login form renders and validates', async ({ page }) => {
    await page.goto('/en/login')

    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible()
    await expect(page.getByLabel('Phone number or Email')).toBeVisible()
    await expect(page.locator('input[name="password"]')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible()
    await expect(page.getByText("Don't have an account? Register", { exact: false })).toBeVisible()
  })

  test('login form shows validation errors', async ({ page }) => {
    await page.goto('/en/login')

    await page.getByRole('button', { name: 'Login' }).click()

    await expect(page.getByText('Phone or email is required')).toBeVisible()
    await expect(page.getByText('Password is required')).toBeVisible()
  })

  test('verify-code page renders', async ({ page }) => {
    await page.goto('/en/verify-code?user_id=usr_test&phone=0901234567')

    await expect(page.getByRole('heading', { name: 'Verify OTP' })).toBeVisible()
    await expect(page.getByLabel('OTP Code')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Verify' })).toBeVisible()
  })

  test('successful register → OTP → login flow with mocked API', async ({ page }) => {
    await page.route('**/api/v1/auth/register', async (route) => {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          code_message: 'REGISTER_SUCCESS',
          data: {
            user_id: 'usr_test123',
            phone: '0901234567',
            otp_required: true,
            otp_expires_in: 300,
          },
        }),
      })
    })

    await page.route('**/api/v1/auth/verify-otp', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          code_message: 'OTP_VERIFIED',
          data: {
            user_id: 'usr_test123',
            verified: true,
          },
        }),
      })
    })

    await page.route('**/api/v1/auth/login', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          code_message: 'LOGIN_SUCCESS',
          data: {
            access_token: 'jwt-smoke-test-token',
            refresh_token: 'refresh-smoke',
            token_type: 'Bearer',
            expires_in: 3600,
            user: {
              user_id: 'usr_test123',
              full_name: 'Smoke Test',
              phone: '0901234567',
              email: 'smoke@test.com',
            },
          },
        }),
      })
    })

    await page.goto('/en/register')
    await page.getByLabel('Full name').fill('Smoke Test')
    await page.getByLabel('Phone number').fill('0901234567')
    await page.getByLabel('Email').fill('smoke@test.com')
    await page.locator('input[name="password"]').fill('P@ssw0rd123')
    await page.getByRole('button', { name: 'Register' }).click()

    await expect(page).toHaveURL(/\/verify-code\?user_id=usr_test123&phone=0901234567/)

    await page.getByLabel('OTP Code').fill('123456')
    await page.getByRole('button', { name: 'Verify' }).click()

    await expect(page).toHaveURL(/.*\/login/)

    await page.goto('/en/login')

    await page.getByLabel('Phone number or Email').fill('0901234567')
    await page.locator('input[name="password"]').fill('P@ssw0rd123')
    await page.getByRole('button', { name: 'Login' }).click()

    await expect(page).toHaveURL(/\/en\/?$/)
  })
})
