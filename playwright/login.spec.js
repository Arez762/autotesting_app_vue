// tests/login.spec.js
import { test, expect } from '@playwright/test'

const baseUrl = 'http://localhost:3000/#/login'

test.describe('Pengujian Halaman Login', () => {
  let startTime

  test.beforeEach(async ({ page }) => {
    startTime = Date.now()
    await page.goto(baseUrl)
  })

  // test.afterEach(async ({ }, testInfo) => {
  //   const duration = Date.now() - startTime
  //   console.log(`⏱ Durasi "${testInfo.title}" = ${duration} ms`)
  // })

  // ✅ TC01 – Form Login Tampil Lengkap
  test('TC01 - Form Login Tampil Lengkap', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible()
    await expect(page.getByPlaceholder('Username')).toBeVisible()
    await expect(page.getByPlaceholder('Password')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Forgot password?' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Sign up' })).toBeVisible()
  })

  // ✅ TC02 – Validasi Input Kosong
  test('TC02 - Validasi Input Kosong', async ({ page }) => {
    await page.getByRole('button', { name: 'Login' }).click()
    await expect(page.getByText('Username dan password wajib diisi')).toBeVisible()
  })

  // ✅ TC03 – Login Berhasil
  test('TC03 - Login Berhasil', async ({ page }) => {
    await page.getByPlaceholder('Username').fill('admin')
    await page.getByPlaceholder('Password').fill('123')
    await page.getByRole('button', { name: 'Login' }).click()

    // ✅ verifikasi redirect
    await expect(page).toHaveURL(/.*dashboard/)

    // ✅ pastikan breadcrumb atau title dashboard muncul
    const breadcrumb = page.locator('li.breadcrumb-item.active', { hasText: 'Dashboard' })
    await expect(breadcrumb).toBeVisible()
  })

  // ✅ TC04 – Login Kredensial Salah
  test('TC04 - Login Kredensial Salah', async ({ page }) => {
    await page.getByPlaceholder('Username').fill('salahUser')
    await page.getByPlaceholder('Password').fill('salahPassword')
    await page.getByRole('button', { name: 'Login' }).click()

    await expect(page.getByText('Username atau password salah')).toBeVisible()
  })

  // ✅ TC05 – Validasi Input Panjang Ekstrem (Boundary Test)
  test('TC05 - Validasi Input Panjang Ekstrem', async ({ page }) => {
    const longInput = 'a'.repeat(300)
    await page.getByPlaceholder('Username').fill(longInput)
    await page.getByPlaceholder('Password').fill(longInput)
    await page.getByRole('button', { name: 'Login' }).click()

    await expect(page.getByText('Input terlalu panjang')).toBeVisible()
  })

  // ✅ TC06 – Timeout API pada Login
  test('TC06 - Timeout API pada Login', async ({ page }) => {
    await page.route('**/users?username=admin&password=123', async (route, request) => {
      // Simulasikan delay respons 5 detik
      await new Promise((resolve) => setTimeout(resolve, 5000))
      await route.continue()
    })

    await page.getByPlaceholder('Username').fill('admin')
    await page.getByPlaceholder('Password').fill('123')
    await page.getByRole('button', { name: 'Login' }).click()

    // Verifikasi pesan timeout
    await expect(page.getByText('Server timeout, coba lagi nanti')).toBeVisible({ timeout: 8000 })
  })

  // ✅ TC07 – Session Expiry Redirect
  test('TC07 - Session Expiry Redirect', async ({ page }) => {
    await page.goto('http://localhost:3000/#/login')
    await page.getByPlaceholder('Username').fill('admin')
    await page.getByPlaceholder('Password').fill('123')
    await page.getByRole('button', { name: 'Login' }).click()

    // Pastikan masuk dashboard
    await expect(page).toHaveURL(/.*dashboard/)
    const breadcrumb = page.locator('li.breadcrumb-item.active', { hasText: 'Dashboard' })
    await expect(breadcrumb).toBeVisible()

    // Hapus session
    await page.evaluate(() => localStorage.removeItem('user'))

    // Reload dan cek redirect ke login
    await page.reload()
    await expect(page).toHaveURL(/.*login/)
  })
})
