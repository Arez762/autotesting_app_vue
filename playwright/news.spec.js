import { test, expect } from '@playwright/test'

// ============================
// Konfigurasi global
// ============================
const username = 'admin'
const password = '123'
const baseUrl = 'http://localhost:3000/#'
const apiUrl = 'http://localhost:5000/news'

// Gunakan judul tetap tanpa random
const newsTitle = 'Berita-Uji-Automation'
const updatedTitle = 'Berita-Edit-Automation'
const timeoutTitle = 'Timeout News Test'
const longTitle = 'A'.repeat(256)

let sharedUpdatedTitle = ''

// ============================
// Helper: Login
// ============================
async function login(page) {
  await page.goto(`${baseUrl}/login`)
  await page.getByPlaceholder('Username').fill(username)
  await page.getByPlaceholder('Password').fill(password)
  await page.getByRole('button', { name: 'Login' }).click()
  await expect(page).toHaveURL(/.*dashboard/)
}

// ============================
// Helper: Buka halaman news
// ============================
async function goToNewsList(page) {
  await page.goto(`${baseUrl}/news/manageNews`)
  await expect(page.getByText('Daftar Berita')).toBeVisible({ timeout: 10000 })
}

// ============================================================
// ✅ TC17 – Akses Halaman News
// ============================================================
test('TC17 - Akses Halaman News', async ({ page }) => {
  await login(page)
  await goToNewsList(page)
})

// ============================================================
// ✅ TC18 – Validasi Tambah Berita Kosong
// ============================================================
test('TC18 - Validasi Tambah Berita Kosong', async ({ page }) => {
  await login(page)
  await goToNewsList(page)

  // Klik tombol tambah
  await page.getByRole('button', { name: '+ Tambah News' }).click()

  // Tunggu modal muncul
  const modal = page.locator('.modal-content')
  await expect(modal).toBeVisible({ timeout: 5000 })

  // Klik Simpan tanpa isi apa pun
  await modal.getByRole('button', { name: /^Simpan$/ }).click()

  // ✅ Validasi pesan alert di dalam modal (bukan field invalid)
  const alert = modal.locator('.alert.alert-danger')
  await expect(alert).toBeVisible({ timeout: 3000 })
  await expect(alert).toContainText('Semua field wajib diisi ❌')

  // Tutup modal
  await modal.getByRole('button', { name: 'Batal' }).click()
  await expect(modal).toBeHidden({ timeout: 5000 })
})

// ============================================================
// ✅ TC19 – Tambah Berita Baru
// ============================================================
test('TC19 - Tambah Berita Baru', async ({ page, request }) => {
  await login(page)
  await goToNewsList(page)

  // Bersihkan dulu jika ada sisa data
  const response = await request.get(apiUrl)
  const items = await response.json()
  const found = items.find((i) => i.title === newsTitle)
  if (found) await request.delete(`${apiUrl}/${found.id}`)

  // Tambah berita baru
  await page.getByRole('button', { name: '+ Tambah News' }).click()
  const modal = page.locator('.modal-body')
  await modal.locator('input[type="text"]').first().fill(newsTitle)
  await modal.locator('textarea').fill('Deskripsi berita untuk pengujian otomatis.')
  await modal.locator('select').selectOption({ index: 1 })
  await modal.locator('input[type="text"]').nth(1).fill('https://via.placeholder.com/150')
  await modal.locator('input[type="date"]').fill('2025-10-06')
  await page.getByRole('button', { name: 'Simpan' }).click()

  await expect(page.locator(`td:has-text("${newsTitle}")`)).toBeVisible({ timeout: 10000 })
})

// ============================================================
// ✅ TC20 – Edit Berita
// ============================================================
test('TC20 - Edit Berita', async ({ page }) => {
  await login(page)
  await goToNewsList(page)

  const row = page.locator(`tr:has(td:has-text("${newsTitle}"))`)
  await expect(row).toBeVisible({ timeout: 10000 })

  await row.getByRole('button', { name: 'Edit' }).click()

  const modal = page.locator('.modal-body')
  await expect(modal).toBeVisible()

  await modal.locator('input[type="text"]').first().fill(updatedTitle)
  await page.getByRole('button', { name: /^Simpan Perubahan$/ }).click()

  await expect(page.locator(`td:has-text("${updatedTitle}")`)).toBeVisible({ timeout: 10000 })

  sharedUpdatedTitle = updatedTitle
})

// ============================================================
// ✅ TC21 – Hapus Berita
// ============================================================
test('TC21 - Hapus Berita', async ({ page }) => {
  await login(page)
  await goToNewsList(page)

  const titleToDelete = sharedUpdatedTitle || updatedTitle

  const row = page.locator(`tr:has(td:has-text("${titleToDelete}"))`)
  await expect(row).toBeVisible({ timeout: 10000 })

  page.on('dialog', (dialog) => dialog.accept())
  await row.getByRole('button', { name: 'Delete' }).click()

  await expect(page.locator(`td:has-text("${titleToDelete}")`)).toHaveCount(0)
})

// ============================================================
// ✅ TC22 – Network Timeout Tambah Berita
// ============================================================
test('TC22 - Network Timeout Tambah Berita', async ({ page, request }) => {
  await login(page)
  await goToNewsList(page)

  // Simulasi delay API > 3 detik
  await page.route(`${apiUrl}`, async (route) => {
    await new Promise((res) => setTimeout(res, 5000))
    await route.fulfill({
      status: 500,
      body: JSON.stringify({ message: 'Server timeout, coba lagi' }),
      headers: { 'Content-Type': 'application/json' },
    })
  })

  // Tambah berita
  await page.getByRole('button', { name: '+ Tambah News' }).click()
  const modal = page.locator('.modal-body')
  await modal.locator('input[type="text"]').first().fill(timeoutTitle)
  await modal.locator('textarea').fill('Uji timeout API pada tambah berita.')
  await modal.locator('select').selectOption({ index: 1 })
  await modal.locator('input[type="text"]').nth(1).fill('https://via.placeholder.com/150')
  await modal.locator('input[type="date"]').fill('2025-10-26')

  await page.getByRole('button', { name: /^Simpan$/ }).click()

  // ✅ Validasi alert server timeout
  const alert = page.locator('.alert.alert-warning', { hasText: 'Server timeout' }).first()
  await expect(alert).toBeVisible({ timeout: 10000 })

  // Bersihkan jika data sempat tersimpan
  const response = await request.get(apiUrl)
  const items = await response.json()
  const found = items.find((i) => i.title === timeoutTitle)
  if (found) await request.delete(`${apiUrl}/${found.id}`)

  await goToNewsList(page)
  await expect(page.locator(`td:has-text("${timeoutTitle}")`)).toHaveCount(0)
})

// ============================================================
// ✅ TC23 – Boundary Test Title Berita
// ============================================================
test('TC23 - Boundary Test Title Berita', async ({ page }) => {
  await login(page)
  await goToNewsList(page)

  await page.getByRole('button', { name: '+ Tambah News' }).click()
  const modal = page.locator('.modal-body')
  await modal.locator('input[type="text"]').first().fill(longTitle)
  await modal.locator('textarea').fill('Boundary test untuk panjang maksimal title.')
  await modal.locator('select').selectOption({ index: 1 })
  await modal.locator('input[type="text"]').nth(1).fill('https://via.placeholder.com/150')
  await modal.locator('input[type="date"]').fill('2025-10-26')
  await page.getByRole('button', { name: 'Simpan' }).click()

  // ✅ Validasi alert "Title terlalu panjang"
  const alert = page.locator('.alert.alert-danger', { hasText: 'Title terlalu panjang' }).first()
  await expect(alert).toBeVisible({ timeout: 5000 })
})
