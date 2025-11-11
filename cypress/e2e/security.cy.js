// cypress/e2e/route-protection.cy.js

describe('Pengujian Modul Proteksi Route', () => {
  const loginUrl = 'http://localhost:3000/#/login'

  beforeEach(() => {
    // 🧹 Bersihkan cache browser (cookies & localStorage)
    cy.clearCookies()
    cy.clearLocalStorage()
  })

  // ✅ TC24 – Proteksi Dashboard
  it('TC24 - Proteksi Dashboard', () => {
    cy.visit('http://localhost:3000/#/dashboard')
    cy.url().should('include', '/login')
    cy.contains('Login').should('be.visible')
  })

  // ✅ TC25 – Proteksi Modul Kategori & News
  it('TC25 - Proteksi Modul Kategori & News', () => {
    // 🔹 Coba akses halaman kategori tanpa login
    cy.visit('http://localhost:3000/#/news/category')
    cy.url().should('include', '/login')
    cy.contains('Login').should('be.visible')

    // 🔹 Coba akses halaman daftar berita tanpa login
    cy.visit('http://localhost:3000/#/news')
    cy.url().should('include', '/login')
    cy.contains('Login').should('be.visible')
  })
})
