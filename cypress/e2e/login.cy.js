/// <reference types="cypress" />

// cypress/e2e/login.cy.js
describe('Pengujian Halaman Login (Vue 3 + CoreUI)', () => {
  const baseUrl = 'http://localhost:3000/#/login'
  let startTime

  beforeEach(() => {
    // 🧹 Bersihkan cache browser
    cy.clearCookies()
    cy.clearLocalStorage()
    startTime = Date.now()
    cy.visit(baseUrl)
  })

  // =========================================================
  // ✅ TC01 – Form Login Tampil Lengkap
  // =========================================================
  it('TC01 - Form Login Tampil Lengkap', () => {
    cy.contains('h1', 'Login').should('be.visible')
    cy.get('input[placeholder="Username"]').should('exist')
    cy.get('input[placeholder="Password"]').should('exist')
    cy.contains('button', 'Login').should('exist')
    cy.contains('button', 'Forgot password?').should('exist')
    cy.contains('h2', 'Sign up').should('exist')
  })

  // =========================================================
  // ✅ TC02 – Validasi Input Kosong
  // =========================================================
  // ✅ TC02 – Validasi Input Kosong
it('TC02 - Validasi Input Kosong', () => {
  cy.contains('button', 'Login').click()

  // Cek apakah pesan error dari aplikasi muncul
  cy.contains('Username dan password wajib diisi', { timeout: 3000 })
    .should('be.visible')
})

  // =========================================================
  // ✅ TC03 – Login Berhasil
  // =========================================================
  it('TC03 - Login Berhasil', () => {
    cy.get('input[placeholder="Username"]').type('admin')
    cy.get('input[placeholder="Password"]').type('123')
    cy.contains('button', 'Login').click()

    cy.url().should('include', '/dashboard')
    cy.contains('Dashboard').should('exist')
  })

  // =========================================================
  // ✅ TC04 – Login Kredensial Salah
  // =========================================================
  it('TC04 - Login Kredensial Salah', () => {
    cy.get('input[placeholder="Username"]').type('salahUser')
    cy.get('input[placeholder="Password"]').type('salahPassword')
    cy.contains('button', 'Login').click()

    cy.contains(/Username atau password salah/i, { timeout: 4000 }).should('exist')
  })

  // =========================================================
  // ✅ TC05 – Validasi Input Panjang Ekstrem (Boundary Test)
  // =========================================================
  it('TC05 - Validasi Input Panjang Ekstrem', () => {
    const longInput = 'a'.repeat(300)
    cy.get('input[placeholder="Username"]').type(longInput)
    cy.get('input[placeholder="Password"]').type(longInput)
    cy.contains('button', 'Login').click()

    cy.contains(/Input terlalu panjang|maksimal 255/i, { timeout: 4000 }).should('exist')
  })

  // =========================================================
  // ✅ TC06 – Timeout API pada Login
  // =========================================================
  it('TC06 - Timeout API pada Login', () => {
    // Simulasi delay respons API login > batas timeout
    cy.intercept('GET', '**/users?username=admin&password=123', (req) => {
      req.reply({
        delay: 5000,
        statusCode: 500,
        body: { message: 'Server timeout' },
      })
    }).as('loginTimeout')

    cy.get('input[placeholder="Username"]').type('admin')
    cy.get('input[placeholder="Password"]').type('123')
    cy.contains('button', 'Login').click()

    cy.wait('@loginTimeout', { timeout: 7000 })
    cy.contains(/Server timeout|coba lagi nanti/i, { timeout: 8000 }).should('be.visible')
  })

  // =========================================================
  // ✅ TC07 – Session Expiry Redirect
  // =========================================================
  it('TC07 - Session Expiry Redirect', () => {
    // Login terlebih dahulu
    cy.get('input[placeholder="Username"]').type('admin')
    cy.get('input[placeholder="Password"]').type('123')
    cy.contains('button', 'Login').click()

    cy.url().should('include', '/dashboard')
    cy.contains('Dashboard').should('exist')

    // Hapus session untuk simulasi expired
    cy.window().then((win) => {
      win.localStorage.removeItem('user')
    })

    // Akses ulang dashboard
    cy.visit('http://localhost:3000/#/dashboard')

    // Tunggu agar redirect sempat terjadi
    cy.wait(2000)

    // Verifikasi diarahkan kembali ke halaman login
    cy.url().should('include', '/login')
    cy.contains('Login').should('exist')
  })
})
