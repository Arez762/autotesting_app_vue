// e2e/route-protection.spec.js
import { test, expect } from '@playwright/test'

const baseURL = 'http://localhost:3000/#'

test.describe('Pengujian Proteksi Route', () => {
  test.beforeEach(async ({ page }) => {
    // buka halaman login dan pastikan localStorage kosong (logout)
    await page.goto(`${baseURL}/login`)
    await page.evaluate(() => window.localStorage.clear())
  })

  test('Proteksi akses ke Dashboard tanpa login', async ({ page }) => {
    await page.goto(`${baseURL}/dashboard`)

    // harus redirect ke login
    await expect(page).toHaveURL(/.*\/login/)
    await expect(page.locator('body')).toContainText('Login')
  })

  test('Proteksi akses ke Kategori tanpa login', async ({ page }) => {
    await page.goto(`${baseURL}/category`)

    await expect(page).toHaveURL(/.*\/login/)
    await expect(page.locator('body')).toContainText('Login')

    await page.goto(`${baseURL}/news/newsList`)

    await expect(page).toHaveURL(/.*\/login/)
    await expect(page.locator('body')).toContainText('Login')
  })
})
