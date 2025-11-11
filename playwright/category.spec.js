// tests/category.spec.js
import { test, expect } from '@playwright/test'

const baseURL = 'http://localhost:3000'
const loginUrl = `${baseURL}/#/login`
const categoryUrl = `${baseURL}/#/news/category`

const username = 'admin'
const password = '123'

test.describe('Modul Category Management (Login per test)', () => {
  let categoryName = `Kategori-${Date.now()}`

  // 🔁 Login ulang setiap test
  test.beforeEach(async ({ page }) => {
    await page.goto(loginUrl)
    await page.getByPlaceholder('Username').fill(username)
    await page.getByPlaceholder('Password').fill(password)
    await page.getByRole('button', { name: 'Login' }).click()
    await page.waitForURL('**/dashboard')

    // langsung ke halaman kategori
    await page.goto(categoryUrl)
    await expect(page.getByText('Category Management')).toBeVisible()
  })

  // TC08
  test('TC08 - Akses Halaman Kategori', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Category Management' })).toBeVisible()
    await expect(page.locator('table')).toBeVisible()
  })

  // TC09
  test('TC09 - Tampil Daftar Kategori', async ({ page }) => {
    await expect(page.locator('table')).toBeVisible()
    const headerCount = await page.locator('table thead th').count()
    expect(headerCount).toBeGreaterThan(1)

    const rows = await page.locator('table tbody tr').count()
    expect(rows).toBeGreaterThanOrEqual(0)
  })

  // TC10
  test('TC10 - Validasi Tambah Kategori Kosong', async ({ page }) => {
    await page.getByRole('button', { name: 'Tambah' }).click()
    await expect(page.getByText('Nama kategori wajib diisi')).toBeVisible()
    await expect(page.getByText('Kategori dengan nama tersebut sudah ada!')).toHaveCount(0)
  })

  // TC11
  test('TC11 - Tambah Kategori Baru', async ({ page }) => {
    await page.getByPlaceholder('Tambah kategori baru').fill(categoryName)
    await page.getByRole('button', { name: 'Tambah' }).click()

    await expect(page.getByText('Kategori berhasil ditambahkan.')).toBeVisible()
    await page.getByRole('button', { name: 'OK' }).click({ force: true })

    await expect(page.locator('table tbody tr td:nth-child(2)', { hasText: categoryName })).toHaveCount(1)
  })

  // TC12
  test('TC12 - Validasi Duplikat Kategori', async ({ page }) => {
    await page.getByPlaceholder('Tambah kategori baru').fill(categoryName)
    await page.getByRole('button', { name: 'Tambah' }).click()

    await expect(page.getByText('Kategori dengan nama tersebut sudah ada!')).toBeVisible()
    await page.getByRole('button', { name: 'OK' }).click({ force: true })
  })

  // TC13
  test('TC13 - Edit Kategori', async ({ page }) => {
    const newName = `Edited-${Date.now()}`
    const row = page.locator('table tbody tr').filter({
      has: page.locator('td:nth-child(2)', { hasText: categoryName }),
    })

    await row.locator('button:has-text("Edit")').click()
    await page.waitForSelector('input[placeholder="Edit nama kategori"]', { state: 'visible' })
    await page.getByPlaceholder('Edit nama kategori').fill(newName)
    await page.getByRole('button', { name: 'Simpan' }).click()

    await expect(page.getByText('Kategori berhasil diperbarui.')).toBeVisible()
    await page.getByRole('button', { name: 'OK' }).click({ force: true })

    await expect(page.locator('td', { hasText: newName })).toHaveCount(1)
    categoryName = newName
  })

  // TC14
  test('TC14 - Hapus Kategori', async ({ page }) => {
    const row = page.locator('table tbody tr').filter({
      has: page.locator('td:nth-child(2)', { hasText: categoryName }),
    })

    await row.locator('button:has-text("Hapus")').click()
    await expect(page.getByRole('heading', { name: 'Yakin ingin menghapus?' })).toBeVisible()
    await page.getByRole('button', { name: 'Ya, hapus!' }).click()

    await expect(page.getByText('Kategori berhasil dihapus.')).toBeVisible()
    await page.getByRole('button', { name: 'OK' }).click({ force: true })

    await expect(page.locator('table tbody tr td:nth-child(2)', { hasText: categoryName })).toHaveCount(0)
  })

  // TC15
  test('TC15 - Network Timeout Tambah Kategori', async ({ page }) => {
    const testName = `Timeout-${Date.now()}`

    // Simulasikan delay API
    await page.route('**/categories', async (route, request) => {
      if (request.method() === 'POST') {
        await new Promise((r) => setTimeout(r, 5000)) // delay 5 detik
        await route.continue()
      } else {
        await route.continue()
      }
    })

    await page.getByPlaceholder('Tambah kategori baru').fill(testName)
    await page.getByRole('button', { name: 'Tambah' }).click()

    // Verifikasi pesan timeout muncul
    await expect(page.getByText('Server timeout, coba lagi nanti')).toBeVisible()
  })

  // TC16
  test('TC16 - Boundary Test Nama Kategori', async ({ page }) => {
    const longName = 'A'.repeat(256)
    await page.getByPlaceholder('Tambah kategori baru').fill(longName)
    await page.getByRole('button', { name: 'Tambah' }).click()

    await expect(page.getByText('Nama kategori terlalu panjang (maksimal 255 karakter)')).toBeVisible()
  })
})
