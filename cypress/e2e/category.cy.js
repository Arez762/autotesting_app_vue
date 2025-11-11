describe('Modul Category Management (Login per test)', () => {
  const username = 'admin'
  const password = '123'
  let categoryName = `Kategori-${Date.now()}`

  beforeEach(() => {
    // 🧹 Bersihkan cache browser (cookies & localStorage)
    cy.clearCookies()
    cy.clearLocalStorage()

    // ✅ Login ulang setiap test
    cy.visit('http://localhost:3000/#/login')
    cy.get('input[placeholder="Username"]').clear().type(username)
    cy.get('input[placeholder="Password"]').clear().type(password)
    cy.contains('button', 'Login').click()
    cy.url().should('include', '#/dashboard')

    // ✅ Masuk ke halaman kategori
    cy.visit('http://localhost:3000/#/news/category')
  })

  // ✅ TC08 - Akses Halaman Kategori
  it('TC08 - Akses Halaman Kategori', () => {
    cy.contains('h4', 'Category Management').should('be.visible')
  })

  // ✅ TC09 - Tampil Daftar Kategori
  it('TC09 - Tampil Daftar Kategori', () => {
    cy.get('table').should('exist')
    cy.get('table thead th').should('have.length.greaterThan', 1)
    cy.get('table tbody tr').should('exist')
  })

  // ✅ TC10 - Validasi Tambah Kategori Kosong
  it('TC10 - Validasi Tambah Kategori Kosong', () => {
    cy.contains('button', 'Tambah').click()

    // Tidak boleh muncul pesan sukses
    cy.contains('Kategori berhasil ditambahkan').should('not.exist')
    cy.contains('Kategori berhasil diperbarui').should('not.exist')

    // Jika muncul alert warning → klik OK
    cy.contains('OK').click({ force: true })
  })

  // ✅ TC11 - Tambah Kategori Baru
  it('TC11 - Tambah Kategori Baru', () => {
    cy.get('input[placeholder="Tambah kategori baru"]').type(categoryName)
    cy.contains('button', 'Tambah').click()

    cy.contains('Kategori berhasil ditambahkan').should('be.visible')
    cy.contains('OK').click({ force: true })
    cy.contains('td', categoryName).should('exist')
  })

  // ✅ TC12 - Validasi Duplikat Kategori
  it('TC12 - Validasi Duplikat Kategori', () => {
    cy.get('input[placeholder="Tambah kategori baru"]').type(categoryName)
    cy.contains('button', 'Tambah').click()

    cy.contains('Kategori dengan nama tersebut sudah ada!').should('be.visible')
    cy.contains('OK').click({ force: true })
  })

  // ✅ TC13 - Edit Kategori
  it('TC13 - Edit Kategori', () => {
    const newName = `Edited-${Date.now()}`

    cy.get('table tbody tr')
      .contains(categoryName)
      .parent('tr')
      .within(() => {
        cy.contains('Edit').click()
      })

    cy.get('input[placeholder="Edit nama kategori"]').clear().type(newName)
    cy.contains('button', 'Simpan').click()

    cy.contains('Kategori berhasil diperbarui').should('be.visible')
    cy.contains('OK').click({ force: true })
    cy.contains('td', newName).should('exist')

    categoryName = newName
  })

  // ✅ TC14 - Hapus Kategori
  it('TC14 - Hapus Kategori', () => {
    cy.get('table tbody tr')
      .contains(categoryName)
      .parent('tr')
      .within(() => {
        cy.contains('Hapus').click()
      })

    cy.contains('Ya, hapus!').click()
    cy.contains('Kategori berhasil dihapus').should('be.visible')
    cy.contains('OK').click({ force: true })
    cy.contains('td', categoryName).should('not.exist')
  })

  // ✅ TC15 - Network Timeout Tambah Kategori (Simulasi Delay API)
  it('TC15 - Network Timeout Tambah Kategori', () => {
    const testName = `Timeout-${Date.now()}`

    // Simulasikan delay pada endpoint POST
    cy.intercept('POST', 'http://localhost:5000/categories', (req) => {
      req.on('response', (res) => {
        res.setDelay(5000) // delay 5 detik → trigger timeout
      })
    }).as('slowRequest')

    // Tambahkan kategori baru (akan kena delay)
    cy.get('input[placeholder="Tambah kategori baru"]').type(testName)
    cy.contains('button', 'Tambah').click()

    // Tunggu hingga timeout terdeteksi
    cy.wait('@slowRequest', { timeout: 6000 })
    cy.contains('Server timeout, coba lagi nanti').should('be.visible')

    // ✅ Cleanup otomatis (hapus jika sempat tersimpan)
    cy.request({
      method: 'GET',
      url: 'http://localhost:5000/categories',
    }).then((res) => {
      const found = res.body.find((cat) => cat.name === testName)
      if (found) {
        cy.request('DELETE', `http://localhost:5000/categories/${found.id}`)
      }
    })
  })

  // ✅ TC16 - Boundary Test (Nama Kategori > 255 karakter)
  it('TC16 - Boundary Test Nama Kategori', () => {
    const longName = 'A'.repeat(256)
    cy.get('input[placeholder="Tambah kategori baru"]').type(longName)
    cy.contains('button', 'Tambah').click()

    cy.contains('Nama kategori terlalu panjang (maksimal 255 karakter)').should('be.visible')
  })
})
