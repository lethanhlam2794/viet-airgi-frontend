import { test, expect } from '@playwright/test'

test.describe('Buyer Auth Smoke', () => {
  test('register form renders and validates', async ({ page }) => {
    await page.goto('/vi/login?register=true')
    await page.waitForLoadState('networkidle')

    const dialog = page.getByRole('dialog', { name: 'Tạo tài khoản' })
    await expect(dialog.getByRole('heading', { name: 'Tạo tài khoản' })).toBeVisible()
    await expect(dialog.getByLabel('Email')).toBeVisible()
    await expect(dialog.getByLabel('Mật khẩu', { exact: true })).toBeVisible()
    await expect(dialog.getByLabel('Xác nhận mật khẩu')).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Tiếp tục', exact: true })).toBeVisible()
  })

  test('register form shows validation errors', async ({ page }) => {
    await page.goto('/vi/login?register=true')
    await page.waitForLoadState('networkidle')

    const dialog = page.getByRole('dialog', { name: 'Tạo tài khoản' })
    // Click input to ensure hydration/JS execution is complete
    await dialog.getByLabel('Email').click()
    await dialog.getByRole('button', { name: 'Tiếp tục', exact: true }).click()

    await expect(dialog.getByText('Email is required')).toBeVisible()
  })

  test('login form renders and validates', async ({ page }) => {
    await page.goto('/vi/login')
    await page.waitForLoadState('networkidle')

    await expect(page.getByRole('heading', { name: 'Đăng nhập' })).toBeVisible()
    await expect(page.getByLabel('Email')).toBeVisible()
    await expect(page.locator('input[name="password"]')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Đăng nhập', exact: true })).toBeVisible()
  })

  test('login form shows validation errors', async ({ page }) => {
    await page.goto('/vi/login')
    await page.waitForLoadState('networkidle')

    await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click()

    await expect(page.getByText('Email is required')).toBeVisible()
    await expect(page.getByText('Password is required')).toBeVisible()
  })

  test('verify-code page renders', async ({ page }) => {
    await page.goto('/vi/verify-code?email=smoke%40test.com')
    await page.waitForLoadState('networkidle')

    await expect(page.getByRole('heading', { name: 'Xác minh mã OTP' })).toBeVisible()
    await expect(page.getByLabel('Mã OTP')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Xác minh' })).toBeVisible()
  })

  test('successful register → OTP → login flow with mocked API', async ({ page }) => {
    await page.route('**/api/v1/auth/register', async (route) => {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            user_id: 'usr_test123',
            email: 'smoke@test.com',
            activation_required: true,
            otp_expires_in: 300,
            countryCode: 'VN',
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
          data: null,
        }),
      })
    })

    await page.route('**/api/v1/auth/login', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            access_token: 'jwt-smoke-test-token',
            refresh_token: 'refresh-smoke',
            token_type: 'Bearer',
            expires_in: 3600,
          },
        }),
      })
    })

    await page.route('**/api/v1/auth/whoami', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            id: 'usr_test123',
            email: 'smoke@test.com',
            fullName: 'Smoke Test',
            phone: '0901234567',
            role: 'buyer',
            status: 'active',
            countryCode: 'VN',
          },
        }),
      })
    })

    await page.goto('/vi/login?register=true')
    await page.waitForLoadState('networkidle')
    
    const dialog = page.getByRole('dialog', { name: 'Tạo tài khoản' })

    // Step 1: Enter email and password in modal
    await dialog.getByLabel('Email').fill('smoke@test.com')
    await dialog.locator('input[name="password"]').fill('Pasw0rd!')
    await dialog.locator('input[name="confirmPassword"]').fill('Pasw0rd!')
    await dialog.getByRole('button', { name: 'Tiếp tục', exact: true }).click()

    // Step 2: Details form modal
    await expect(dialog.getByRole('heading', { name: 'Tạo tài khoản' }).first()).toBeVisible()
    await expect(dialog.getByLabel('Họ và tên')).toBeVisible()
    await dialog.getByLabel('Họ và tên').fill('Smoke Test')
    await dialog.getByLabel('Số điện thoại').fill('0901234567')
    await dialog.getByRole('checkbox', { name: 'Tôi đồng ý với' }).click()
    await dialog.getByRole('button', { name: 'Nộp' }).click()

    // Verify redirected to verify-code with email
    await expect(page).toHaveURL(/\/verify-code\?email=smoke%40test\.com/)

    // Verify code flow
    await page.getByLabel('Mã OTP').fill('123456')
    await page.getByRole('button', { name: 'Xác minh' }).click()

    await expect(page).toHaveURL(/.*\/login/)

    await page.goto('/vi/login')
    await page.waitForLoadState('networkidle')

    await page.getByLabel('Email').fill('smoke@test.com')
    await page.locator('input[name="password"]').fill('Pasw0rd!')
    await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click()

    await expect(page).toHaveURL(/\/vi\/?$/)
  })
})
