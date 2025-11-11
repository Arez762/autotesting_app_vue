/// <reference types="cypress" />

describe('Modul News Management (Vue 3 + CoreUI)', () => {
    const username = 'admin'
    const password = '123'
    const BASE_URL = 'http://localhost:3000/#'
    let newsTitle = 'Berita-Uji-Cypress'
    const updatedTitle = 'Berita-Edit-Cypress'
    const timeoutTitle = 'Timeout-News-Cypress'
    const longTitle = 'A'.repeat(256)

    // 🔁 Login dan navigasi ke halaman berita sebelum setiap test
    beforeEach(() => {
        cy.clearCookies()
        cy.clearLocalStorage()

        cy.visit(`${BASE_URL}/login`)
        cy.get('input[placeholder="Username"]').clear().type(username)
        cy.get('input[placeholder="Password"]').clear().type(password)
        cy.contains('button', 'Login').click()
        cy.url().should('include', '#/dashboard')

        // Buka halaman daftar berita
        cy.visit(`${BASE_URL}/news/manageNews`)
        cy.contains('h4', 'Daftar Berita', { timeout: 10000 }).should('be.visible')
    })

    // ✅ TC17 - Akses halaman berita
    it('TC17 - Akses halaman berita', () => {
        cy.contains('h4', 'Daftar Berita').should('be.visible')
        cy.contains('+ Tambah News').should('be.visible')
        cy.get('table').should('exist')
    })

    // ✅ TC18 - Validasi tambah berita tanpa isi field
    it('TC18 - Validasi tambah berita kosong', () => {
        cy.contains('+ Tambah News').click()
        cy.contains('button', 'Simpan').click()
        cy.contains('Semua field wajib diisi ❌', { timeout: 3000 }).should('be.visible')
        cy.contains('button', 'Batal').click()
    })

    // ✅ TC19 - Tambah berita baru (versi stabil)
    it('TC19 - Tambah berita baru', () => {
        const newsTitle = 'Berita-Uji-Cypress'

        // Klik tombol tambah
        cy.contains('+ Tambah News').click({ force: true })

        // 🔹 Tunggu modal benar-benar siap
        cy.get('.modal.fade.show', { timeout: 10000 })
            .should('be.visible')
            .and('have.attr', 'aria-modal', 'true')
            .within(() => {
                // Tunggu input pertama muncul
                cy.get('label:contains("Judul")')
                    .next('input')
                    .should('exist')
                    .and('be.visible')
                    .and('not.be.disabled')
                    .clear({ force: true })
                    .type(newsTitle, { force: true })

                cy.get('label:contains("Deskripsi")')
                    .next('textarea')
                    .clear({ force: true })
                    .type('Deskripsi berita otomatis untuk pengujian.', { force: true })

                cy.get('label:contains("Kategori")')
                    .next('select')
                    .select(1, { force: true })

                cy.get('label:contains("Image Link")')
                    .next('input')
                    .clear({ force: true })
                    .type('https://via.placeholder.com/150', { force: true })

                cy.get('label:contains("Tanggal")')
                    .next('input[type="date"]')
                    .clear({ force: true })
                    .type('2025-10-26', { force: true })
            })

        // Klik simpan dan tunggu hasil
        cy.contains('button', 'Simpan').click({ force: true })

        // Pastikan berita tampil di tabel
        cy.contains('td', newsTitle, { timeout: 10000 }).should('exist')
    })



    // ✅ TC20 - Edit berita
    it('TC20 - Edit berita', () => {
        const updatedTitle = 'Berita-Edit-Cypress'

        // Cari berita berdasarkan judul awal
        cy.contains('td', 'Berita-Uji-Cypress', { timeout: 10000 })
            .should('exist')
            .parents('tr')
            .within(() => {
                cy.contains('Edit').click({ force: true })
            })

        // Pastikan modal muncul
        cy.get('.modal.fade.show', { timeout: 10000 })
            .should('be.visible')
            .and('have.attr', 'aria-modal', 'true')
            .within(() => {
                // Judul
                cy.get('label:contains("Judul")')
                    .next('input')
                    .should('exist')
                    .and('be.visible')
                    .clear({ force: true })
                    .type(updatedTitle, { force: true })

                // Deskripsi
                cy.get('label:contains("Deskripsi")')
                    .next('textarea')
                    .clear({ force: true })
                    .type('Deskripsi berita hasil edit otomatis.', { force: true })

                // Kategori
                cy.get('label:contains("Kategori")')
                    .next('select')
                    .select(1, { force: true })

                // Image Link
                cy.get('label:contains("Image Link")')
                    .next('input')
                    .clear({ force: true })
                    .type('https://via.placeholder.com/300', { force: true })

                // Tanggal
                cy.get('label:contains("Tanggal")')
                    .next('input[type="date"]')
                    .clear({ force: true })
                    .type('2025-10-26', { force: true })
            })

        // Klik tombol Simpan
        cy.contains('button', 'Simpan').click({ force: true })

        // Verifikasi berita sudah berubah
        cy.contains('td', updatedTitle, { timeout: 10000 }).should('exist')
    })

// ✅ TC21 - Hapus berita (versi sinkron & stabil)
it('TC21 - Hapus berita', () => {
    const newsTitle = 'Berita-Edit-Cypress'

    // Pastikan halaman manage news terbuka
    cy.visit('http://localhost:3000/#/news/manageNews')

    // Pastikan daftar berita muncul
    cy.contains('h4', 'Daftar Berita', { timeout: 10000 }).should('be.visible')

    // Tunggu data berita dimuat
    cy.wait(1000)

    // Cari berita berdasarkan judul hasil edit
    cy.contains('td', newsTitle, { timeout: 10000 })
        .should('exist')
        .parents('tr')
        .within(() => {
            cy.contains('Delete').click({ force: true })
        })

    // 🔹 Verifikasi berita sudah terhapus dari tabel
    cy.contains('td', newsTitle, { timeout: 10000 }).should('not.exist')
})


    // ✅ TC22 - Network timeout tambah berita
    it('TC22 - Network timeout tambah berita', () => {
        const timeoutTitle = 'Timeout-News-Cypress'

        cy.intercept('POST', '**/news', (req) => {
            req.reply({
                delay: 5000,
                statusCode: 500,
                body: { message: 'Server timeout' },
            })
        }).as('addNewsTimeout')

        cy.contains('+ Tambah News').click({ force: true })

        // Tunggu modal benar-benar muncul
        cy.get('.modal.fade.show', { timeout: 10000 })
            .should('be.visible')
            .and('have.attr', 'aria-modal', 'true')
            .within(() => {
                cy.get('label:contains("Judul")')
                    .next('input')
                    .should('exist')
                    .and('be.visible')
                    .type(timeoutTitle, { force: true })

                cy.get('label:contains("Deskripsi")')
                    .next('textarea')
                    .type('Uji timeout pada endpoint news.', { force: true })

                cy.get('label:contains("Kategori")')
                    .next('select')
                    .select(1, { force: true })

                cy.get('label:contains("Image Link")')
                    .next('input')
                    .type('https://via.placeholder.com/150', { force: true })

                cy.get('label:contains("Tanggal")')
                    .next('input[type="date"]')
                    .type('2025-10-26', { force: true })
            })

        cy.contains('button', 'Simpan').click({ force: true })

        cy.wait('@addNewsTimeout')
        cy.contains(/Server timeout|coba lagi/i, { timeout: 7000 }).should('be.visible')
    })

    // ✅ TC23 - Boundary test panjang maksimal title
    it('TC23 - Boundary test panjang title berita', () => {
        const longTitle = 'A'.repeat(256)

        cy.contains('+ Tambah News').click({ force: true })

        cy.get('.modal.fade.show', { timeout: 10000 })
            .should('be.visible')
            .and('have.attr', 'aria-modal', 'true')
            .within(() => {
                cy.get('label:contains("Judul")')
                    .next('input')
                    .should('exist')
                    .and('be.visible')
                    .type(longTitle, { force: true })

                cy.get('label:contains("Deskripsi")')
                    .next('textarea')
                    .type('Boundary test untuk panjang maksimal judul.', { force: true })

                cy.get('label:contains("Kategori")')
                    .next('select')
                    .select(1, { force: true })

                cy.get('label:contains("Image Link")')
                    .next('input')
                    .type('https://via.placeholder.com/150', { force: true })

                cy.get('label:contains("Tanggal")')
                    .next('input[type="date"]')
                    .type('2025-10-26', { force: true })
            })

        cy.contains('button', 'Simpan').click({ force: true })
        cy.contains(/Title terlalu panjang|maks 255/i, { timeout: 5000 }).should('be.visible')
    })

})
